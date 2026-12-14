import {
  DATADOG_CUSTOM_VARIABLES_PATH,
  DATADOG_NOTIFICATION_RULES_PATH,
  DATADOG_WEBHOOKS_PATH,
  GRAFANA_CONTACT_POINTS_PATH,
  GRAFANA_POLICIES_PATH,
  GRAFANA_WRITE_HEADERS,
} from "../telemetry/constants.js";
import type {
  DatadogConfig,
  GrafanaConfig,
  GrafanaRoute,
  ProviderFetch,
} from "../telemetry/types.js";
import {
  datadogApiUrl,
  deleteIfExists,
  grafanaUrl,
  requestJson,
} from "../telemetry/utils.js";
import {
  INVESTIGATION_LIMITS,
  KEPT_INVESTIGATION_STARTS,
} from "./constants.js";
import { AlertQuotaModel, AlertScopeModel, AlertWatchModel } from "./models.js";

class AlertWatches {
  public find(scheduleId: string) {
    return AlertWatchModel.findOne({ scheduleId }).lean();
  }

  public remove(scheduleId: string) {
    return AlertWatchModel.deleteOne({ scheduleId });
  }
}

class AlertScopes {
  public set(scheduleId: string, scope: string) {
    return AlertScopeModel.updateOne(
      { scheduleId },
      { $set: { scope } },
      { upsert: true },
    );
  }

  public find(scheduleId: string) {
    return AlertScopeModel.findOne({ scheduleId }).lean();
  }

  public remove(scheduleId: string) {
    return AlertScopeModel.deleteOne({ scheduleId });
  }
}

const countStartsSince = (since: Date) => ({
  $size: {
    $filter: { input: "$startedAt", cond: { $gte: ["$$this", since] } },
  },
});

class AlertQuotas {
  public async claimInvestigation(
    principal: string,
    repository: string,
    startedAt: Date,
  ) {
    await AlertQuotaModel.updateOne(
      { principal, repository },
      { $setOnInsert: { startedAt: [] } },
      { upsert: true },
    );

    const withinLimits = INVESTIGATION_LIMITS.map(
      ({ maxInvestigations, windowMs }) => ({
        $lt: [
          countStartsSince(new Date(startedAt.getTime() - windowMs)),
          maxInvestigations,
        ],
      }),
    );

    return AlertQuotaModel.findOneAndUpdate(
      { principal, repository, $expr: { $and: withinLimits } },
      {
        $push: {
          startedAt: {
            $each: [startedAt],
            $sort: 1,
            $slice: -KEPT_INVESTIGATION_STARTS,
          },
        },
      },
      { new: true },
    ).lean();
  }

  public find(principal: string, repository: string) {
    return AlertQuotaModel.findOne({ principal, repository }).lean();
  }
}

class LegacySubscriptions {
  public async removeDatadog(
    fetch: ProviderFetch,
    config: DatadogConfig,
    { notificationRule, webhook, secretVariable }: Record<string, string>,
  ) {
    const paths = [
      notificationRule &&
        `${DATADOG_NOTIFICATION_RULES_PATH}/${notificationRule}`,
      webhook && `${DATADOG_WEBHOOKS_PATH}/${webhook}`,
      secretVariable && `${DATADOG_CUSTOM_VARIABLES_PATH}/${secretVariable}`,
    ];

    for (const path of paths) {
      if (path) {
        await deleteIfExists(fetch, datadogApiUrl(config, path));
      }
    }
  }

  public async removeGrafana(
    fetch: ProviderFetch,
    config: GrafanaConfig,
    { contactPoint, policy }: Record<string, string>,
  ) {
    if (policy !== undefined) {
      const url = grafanaUrl(config, GRAFANA_POLICIES_PATH);

      const { routes = [], ...root } = await requestJson<GrafanaRoute>(
        fetch,
        url,
      );

      await requestJson<unknown>(fetch, url, {
        method: "PUT",
        headers: GRAFANA_WRITE_HEADERS,
        body: JSON.stringify({
          ...root,
          routes: routes.filter(({ receiver }) => receiver !== policy),
        }),
      });
    }

    // WARNING: Grafana refuses to delete a contact point a policy still routes to, so the route goes first.
    if (contactPoint !== undefined) {
      await deleteIfExists(
        fetch,
        grafanaUrl(config, `${GRAFANA_CONTACT_POINTS_PATH}/${contactPoint}`),
        GRAFANA_WRITE_HEADERS,
      );
    }
  }
}

export const AlertWatchCommands = new AlertWatches();

export const AlertQuotaCommands = new AlertQuotas();

export const AlertScopeCommands = new AlertScopes();

export const LegacySubscriptionCommands = new LegacySubscriptions();

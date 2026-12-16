#!/bin/sh
# Regenerates the API operations the factory's catalog offers, from each provider's official spec.
set -eu

cd "$(dirname "$0")/../../.."

OUT=agents/factory/src/catalog/operations
DATADOG_SPECS=https://raw.githubusercontent.com/DataDog/datadog-api-client-python/master/.generator/schemas

pnpm api-operations \
  https://github.com/getsentry/sentry/releases/download/api@3.37.0/openapi-derefed.json \
  "$OUT/sentry.ts" SENTRY_OPERATIONS \
  --tag Events --tag Projects --tag Releases --tag Organizations --tag Users --tag Teams \
  --tag Environments --tag Discover --tag Explore --tag Dashboards --tag Monitors --tag Crons \
  --tag Replays --tag Seer --tag Flags --tag Profiling \
  --exclude-path /keys/ --exclude-path /hooks/ --exclude-path /symbol-sources/ \
  --exclude-path /custom-inbound-filters/ --exclude-path /files/ --exclude-path /spike-protections/ \
  --exclude-path /seer/ --exclude-path /chunk-upload/ --exclude-path /artifactbundle/ \
  --exclude-path /org-auth-tokens/ --exclude-path /project-keys/ --exclude-path /relay_usage/ \
  --exclude-path /inbox/ --exclude-path /agent-handoff/ --exclude-path /starred-service-spans/ \
  --exclude-path /replays/jobs/ --exclude-path /context/ \
  --exclude createOrganizationProject --exclude updateProject --exclude deleteProject \
  --exclude createProjectCodeOwners --exclude updateProjectCodeOwners --exclude deleteProjectCodeOwners \
  --exclude updateProjectFilter --exclude updateProjectOwnership --exclude linkProjectRepository \
  --exclude addProjectTeam --exclude deleteProjectTeam --exclude createTeamProject \
  --exclude updateOrganization --exclude addOrganizationMember --exclude updateOrganizationMember \
  --exclude deleteOrganizationMember --exclude addOrganizationMemberTeam \
  --exclude updateOrganizationMemberTeam --exclude deleteOrganizationMemberTeam \
  --exclude createOrganizationTeam --exclude updateTeam --exclude deleteTeam \
  --exclude createOrganizationWorkflow --exclude updateOrganizationWorkflow \
  --exclude updateOrganizationWorkflows --exclude deleteOrganizationWorkflow \
  --exclude deleteOrganizationWorkflows --exclude createOrganizationProjectDetector \
  --exclude updateOrganizationDetector --exclude updateOrganizationDetectors \
  --exclude deleteOrganizationDetector --exclude deleteOrganizationDetectors \
  --exclude createOrganizationMonitor --exclude updateOrganizationMonitor \
  --exclude updateProjectMonitor --exclude deleteOrganizationMonitor --exclude deleteProjectMonitor

pnpm api-operations \
  https://dac-static.atlassian.com/cloud/jira/platform/swagger-v3.v3.json \
  "$OUT/jira.ts" JIRA_OPERATIONS \
  --tag Issues --tag "Issue search" --tag "Issue comments" --tag Projects --tag "Issue attachments" \
  --tag "Issue links" --tag "Issue link types" --tag "Issue remote links" --tag "Issue watchers" \
  --tag "Issue worklogs" --tag "Issue fields" --tag "Issue priorities" --tag "Issue resolutions" \
  --tag "Issue types" --tag JQL --tag Myself --tag "User search" --tag "Project versions" \
  --tag "Project components" --tag Status --tag Filters --tag Labels --tag "Server info" \
  --exclude searchForIssuesUsingJql --exclude searchForIssuesUsingJqlPost \
  --exclude archiveIssuesAsync --exclude archiveIssues --exclude unarchiveIssues \
  --exclude exportArchivedIssues --exclude getIssueAdfLimitReport --exclude getIssueLimitReport \
  --exclude createProject --exclude updateProject --exclude deleteProject --exclude archiveProject \
  --exclude deleteProjectAsynchronously --exclude restore --exclude getNotificationSchemeForProject \
  --exclude getAttachmentContent --exclude getAttachmentThumbnail \
  --exclude createIssueLinkType --exclude updateIssueLinkType --exclude deleteIssueLinkType \
  --exclude createCustomField --exclude updateCustomField --exclude deleteCustomField \
  --exclude restoreCustomField --exclude trashCustomField --exclude getTrashedFieldsPaginated \
  --exclude getContextsForFieldDeprecated \
  --exclude createPriority --exclude setDefaultPriority --exclude movePriorities \
  --exclude deletePriority --exclude updatePriority \
  --exclude createResolution --exclude setDefaultResolution --exclude moveResolutions \
  --exclude deleteResolution --exclude updateResolution \
  --exclude createIssueType --exclude updateIssueType --exclude deleteIssueType \
  --exclude createIssueTypeAvatar --exclude getAuditEntries --exclude migrateQueries \
  --exclude sanitiseJqlQueries --exclude getPreference --exclude setPreference \
  --exclude removePreference --exclude getLocale --exclude setLocale \
  --exclude createStatuses --exclude updateStatuses --exclude deleteStatusesById \
  --exclude changeFilterOwner --exclude resetColumns --exclude setColumns \
  --exclude mergeVersions --exclude moveVersion --exclude deleteAndReplaceVersion \
  --exclude createRelatedWork --exclude updateRelatedWork --exclude deleteRelatedWork \
  --exclude bulkDeleteWorklogs --exclude bulkMoveWorklogs

pnpm api-operations \
  "$DATADOG_SPECS/v1/openapi.yaml" \
  "$OUT/datadogV1.ts" DATADOG_V1_OPERATIONS \
  --tag Monitors --tag Metrics --tag Dashboards --tag Hosts --tag Tags \
  --tag "Service Level Objectives" --tag Notebooks \
  --exclude-path /dashboard/public --exclude-path /bulk_delete \
  --exclude CreateDashboard --exclude UpdateDashboard --exclude RestoreDashboards \
  --exclude DeleteDashboards --exclude ValidateMonitor --exclude ValidateExistingMonitor \
  --exclude UpdateMetricMetadata \
  --exclude CreateHostTags --exclude UpdateHostTags --exclude DeleteHostTags \
  --exclude ListMonitorDowntimes

pnpm api-operations \
  "$DATADOG_SPECS/v2/openapi.yaml" \
  "$OUT/datadogV2.ts" DATADOG_V2_OPERATIONS \
  --tag Monitors --tag Events --tag Logs --tag Metrics --tag Dashboards --tag Downtimes \
  --tag Incidents --tag "Service Level Objectives" --tag Spans --tag "Error Tracking" \
  --tag "Software Catalog" --tag "Service Definition" \
  --exclude-path /incidents/config/ --exclude-path /relationships/ --exclude-path /attachments \
  --exclude-path /impacts --exclude-path /timestamp-overrides --exclude-path /servicenow-records \
  --exclude-path /configurations --exclude-path /tag-indexing-rule \
  --exclude-path /historical-metrics-configurations --exclude-path /derived-metrics \
  --exclude-path /monitor/policy --exclude-path /monitor/template \
  --exclude-path /monitor/notification_rule --exclude-path /ingestion/ \
  --exclude SubmitLog --exclude SubmitMetrics --exclude ImportIncident \
  --exclude CreateTagConfiguration --exclude UpdateTagConfiguration \
  --exclude DeleteTagConfiguration --exclude EstimateMetricsOutputSeries \
  --exclude UpsertCatalogKind --exclude DeleteCatalogKind

pnpm api-operations \
  https://raw.githubusercontent.com/grafana/grafana/main/public/openapi3.json \
  "$OUT/grafana.ts" GRAFANA_OPERATIONS \
  --tag dashboards --tag datasources --tag folders --tag search --tag annotations --tag health \
  --tag versions --tag provisioning --tag snapshots --tag library_elements \
  --exclude-path /public-dashboards --exclude-path /public/ --exclude-path /permissions \
  --exclude-path /proxy/ --exclude-path /resources/ --exclude-path /snapshots-delete/ \
  --exclude postGraphiteAnnotation --exclude massDeleteAnnotations --exclude importDashboard \
  --exclude interpolateDashboard --exclude addDataSource --exclude updateDataSourceByUID \
  --exclude deleteDataSourceByUID --exclude deleteDataSourceByName --exclude createCorrelation \
  --exclude updateCorrelation --exclude deleteCorrelation --exclude createFolder \
  --exclude updateFolder --exclude deleteFolder --exclude moveFolder --exclude getSharingOptions \
  --exclude createLibraryElement --exclude updateLibraryElement --exclude deleteLibraryElementByUID \
  --exclude RoutePostContactpoints --exclude RoutePutContactpoint --exclude RouteDeleteContactpoints \
  --exclude RoutePostMuteTiming --exclude RoutePutMuteTiming --exclude RouteDeleteMuteTiming \
  --exclude RoutePutPolicyTree --exclude RouteResetPolicyTree --exclude RoutePutTemplate \
  --exclude RouteDeleteTemplate

pnpm api-operations \
  "https://us.posthog.com/api/schema/?format=json" \
  "$OUT/posthog.ts" POSTHOG_OPERATIONS \
  --tag logs --tag error_tracking --tag dashboards --tag alerts --tag events --tag persons \
  --tag feature_flags --tag annotations --tag session_recordings --tag tracing --tag metrics \
  --tag apm --tag health_issues --tag releases --tag event_definitions --tag property_definitions \
  --tag insights \
  --exclude-path /generate_metadata/ --exclude-path /data_checks/ --exclude-path /insights/cancel/ \
  --exclude-path _rules/ --exclude-path /sharing/ --exclude-path /symbol_sets/ \
  --exclude-path /sentry_migration/ --exclude-path /destinations/ --exclude-path /dashboard_imports/ \
  --exclude-path /suggested_dashboards/ --exclude-path /bulk_ --exclude-path /views/ \
  --exclude-path /recommendations/ --exclude-path /spike_detection_config/ --exclude-path /settings/ \
  --exclude-path /explanations/ --exclude-path /golang/ --exclude-path /python/ \
  --exclude-path /typescript/ --exclude-path tile --exclude-path widget \
  --exclude insights_create --exclude insights_update --exclude insights_partial_update \
  --exclude alerts_create --exclude alerts_update --exclude alerts_partial_update \
  --exclude alerts_simulate_create --exclude logs_alerts_create --exclude logs_alerts_update \
  --exclude logs_alerts_partial_update --exclude logs_alerts_destroy \
  --exclude logs_alerts_simulate_create --exclude logs_alerts_reset_create \
  --exclude persons_properties_timeline_create \
  --exclude persons_update --exclude persons_partial_update --exclude persons_delete_property_create \
  --exclude persons_split_create --exclude persons_update_property_create \
  --exclude dashboards_create_from_template_json_create \
  --exclude dashboards_create_unlisted_dashboard_create --exclude dashboards_subscribe_nudge_create \
  --exclude event_definitions_create --exclude event_definitions_update \
  --exclude event_definitions_partial_update --exclude event_definitions_destroy \
  --exclude event_definitions_stop_ingesting_create --exclude property_definitions_update \
  --exclude property_definitions_partial_update --exclude property_definitions_destroy

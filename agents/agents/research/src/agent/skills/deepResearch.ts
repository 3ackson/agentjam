import { MarkdownPromptRenderer } from "@4arch/strompt";
import {
  CHAIN_FILES_NOTE,
  DEFAULT_UPLOAD_LIMITS,
  uploadLimitsText,
} from "@agentjam/lib-harness";
import { modelChoiceSchema } from "@agentjam/lib-models";
import { accept, isIntervalAtLeast, reject } from "@agentjam/sdk";
import { posix } from "node:path";
import { z } from "zod";
import { MATRIX_FILE } from "../../kinds/constants.js";
import { deliverableSchema } from "../../kinds/types.js";
import {
  MIN_RESEARCH_INTERVAL_MINUTES,
  PROJECT_PACK_NAME,
} from "../../research/constants.js";
import { ResearchServices } from "../../research/services.js";
import {
  DEEP_RESEARCH_PRICE,
  DEEP_RESEARCH_SKILL_NAME,
  DIGEST_SKILL_NAME,
  MONITOR_SKILL_NAME,
} from "../constants.js";
import { defineSkill } from "../types.js";

// WARNING: a missing input reads as {}, since the SDK rejects a proposal that sends no input to a skill whose schema requires an object.
const deepResearchInputSchema = z
  .object({
    format: deliverableSchema
      .optional()
      .describe(
        "The file to deliver beside the Markdown report: pdf, docx for Word, pptx for slides, xlsx for a workbook of the " +
          "tables, csv for one dataset, or dashboard for one HTML page of figures, charts and tables. Leave it out for the report alone",
      ),
    ...modelChoiceSchema().shape,
  })
  .prefault({});

const description = () => {
  const renderer = new MarkdownPromptRenderer();

  renderer.section(DEEP_RESEARCH_SKILL_NAME, (skillSection) => {
    skillSection
      .subsection("Description", (subsection) => {
        subsection
          .text(
            "Performs deep research on a task, browsing and searching the web and reading attached files. It works " +
              "out from the task's text and attachments which kind of report the task asks for, and writes it:",
          )
          .unorderedList("Kinds of report", (kinds) => {
            kinds
              .bullet("Research: answers any question from the web")
              .bullet(
                "Data analysis: analyzes attached data files, such as CSV and XLSX tables and PDF reports, and answers " +
                  "the question from them. " +
                  "Every figure is computed by a script that is kept and tied to the rows it rests on, and charts and " +
                  "result tables come as files",
              )
              .bullet(
                "Comparison: compares options, such as products, vendors, tools or places, in a matrix " +
                  "with the options across and the criteria down, each cell cited, and recommends by use case. Name " +
                  "the options and what the choice turns on, or leave either open. The matrix also comes as " +
                  posix.basename(MATRIX_FILE),
              )
              .bullet(
                "Fact check: checks whether claims are true, in the text, at an article's address or in an attached document. Each claim is traced to where it was made and gets a verdict of True, Mostly " +
                  "true, Misleading, False or Unverifiable, in a table that opens the report",
              )
              .bullet(
                "Literature review: reviews the published research on a topic, searching open scholarly indexes for " +
                  "papers, and organizes what the studies find and how strong they are by theme, with a table of the " +
                  "studies. Say the field, the population and the period to cover",
              );
          });
      })
      .subsection("Attached files", (subsection) => {
        subsection.text(
          "Attached files, such as data tables or documents, are copied into the sandbox to read, " +
            `${uploadLimitsText(DEFAULT_UPLOAD_LIMITS)}. ${CHAIN_FILES_NOTE}`,
        );
      })
      .subsection("Result", (subsection) => {
        subsection.text(
          "Returns a report in Markdown whose every claim is a footnote quoting the source it rests on, checked " +
            "against the saved sources and reviewed before delivery. Where a question couldn't be answered or a " +
            `claim couldn't be supported, the report says so at its end. ${PROJECT_PACK_NAME} comes with it, ` +
            "holding the sources, notes, scripts and report. Ask in the task's text for a chart to get it as a file. " +
            "A task that asks only for files, such as a spreadsheet or downloaded documents, gets them without a report.",
        );
      })
      .subsection("Open Tasks", (subsection) => {
        subsection.text(
          "A task or schedule that names no skill comes here. One that asks to keep watching a page or a topic " +
            `also opens a ${MONITOR_SKILL_NAME} or ${DIGEST_SKILL_NAME} schedule for it, unless it takes no ` +
            `schedules. Scheduled itself, it runs at most every ${MIN_RESEARCH_INTERVAL_MINUTES} minutes.`,
        );
      })
      .subsection("Follow-ups", (subsection) => {
        subsection.text(
          `A follow-up, or a new task attaching its ${PROJECT_PACK_NAME}, goes on from the earlier research and ` +
            "its data instead of starting over. Say what to add, correct or drop.",
        );
      })
      .subsection("Deliverable", (subsection) => {
        subsection.text(
          'To also get the report as a file, send the input { "format": ... } with one of pdf, docx (Word), pptx (slides), xlsx (a workbook of the tables), csv (one ' +
            "dataset) or dashboard (one HTML page of headline figures, charts and tables that opens in any browser). " +
            "The task isn't finished without the file. No input gets the report alone on the default model.",
        );
      });
  });

  return renderer.render();
};

export const deepResearch = defineSkill({
  name: DEEP_RESEARCH_SKILL_NAME,
  description: description(),
  default: true,
  summary:
    "Researches any question on the web or in attached files and returns a cited report. Send any open task, " +
    "including one to keep watching a page or a topic over time.",
  input: deepResearchInputSchema,
  price: DEEP_RESEARCH_PRICE,
  consider: ({ cron }) => {
    if (
      cron !== undefined &&
      !isIntervalAtLeast(cron, MIN_RESEARCH_INTERVAL_MINUTES * 60_000)
    ) {
      return reject(
        `"${DEEP_RESEARCH_SKILL_NAME}" runs at most every ${MIN_RESEARCH_INTERVAL_MINUTES} minutes, but ` +
          `"${cron.expression}" runs more often. Use a cron such as "0 8 * * 1" for every Monday morning.`,
      );
    }

    return accept();
  },
  perform: (task, context) =>
    ResearchServices.research(context, task, undefined, task.input),
});

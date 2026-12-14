export type SecondaryEditorKind =
  | 'project-case-study'
  | 'engineering-evidence'
  | 'source-control'
  | 'engineering-portfolio';

export interface SecondaryEditorTarget {
  kind: SecondaryEditorKind;
  path: string;
  title: string;
  fileName: string;
  projectId?: string;
}

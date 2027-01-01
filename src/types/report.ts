export interface ArtifactEntry {
  file: string;
  bytes: number;
  sha256: string;
}

export interface ArtifactsManifest {
  generatedAt: string;
  version: string;
  artifacts: {
    chromeZip: ArtifactEntry;
    firefoxZip: ArtifactEntry;
    firefoxXpi: ArtifactEntry;
    sourceZip: ArtifactEntry;
  };
}

export interface TestCaseResult {
  name: string;
  passed: boolean;
}

export interface BrowserReportSection {
  browser: string;
  version: string;
  status: string;
  mode: string;
  passed: number;
  failed: number;
  loadedFonts?: string[];
  checks: TestCaseResult[];
  snapshots?: Record<
    string,
    {
      dirAttr: string | null;
      computedDir: string;
      computedTextAlign: string;
      computedFont: string;
      unicodeBidi: string;
      text: string;
    } | null
  >;
  note: string;
}

export interface SiteTestEntry {
  host: string;
  name: string;
  tier: string;
  adapter: string;
  liveAuthTest: string;
}

export interface BrowserTestReport {
  generatedAt: string;
  version: string;
  environment: {
    node: string;
    platform: string;
    arch: string;
    chromiumBinary: boolean;
    firefoxBinary: boolean;
  };
  summary: {
    unitPassed: number;
    unitFailed: number;
    integrationPassed: number;
    integrationFailed: number;
    chromePassed: number;
    chromeFailed: number;
    firefoxChecksPassed: number;
    firefoxChecksFailed: number;
  };
  unit: { file: string; durationMs: number; passed: number; failed: number; cases: TestCaseResult[] };
  integration: { file: string; durationMs: number; passed: number; failed: number; cases: TestCaseResult[] };
  browsers: {
    chrome: BrowserReportSection;
    firefox: BrowserReportSection;
  };
  sites: SiteTestEntry[];
  limitations: string[];
}

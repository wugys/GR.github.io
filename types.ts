export interface ProposalData {
  productName: string;
  tagline: string;
  price: string;
  quantity: string;
  leadTime: string;
  specs: string[];
  features: string[];
  reasons: string[];
  userScenarioImages: string[];
}

export enum AppStep {
  URL_INPUT = 1,
  PRINT_GUIDE = 2,
  UPLOAD_DATA = 3,
  ANALYZING = 4,
  PREVIEW_EXPORT = 5
}

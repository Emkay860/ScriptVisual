export interface StoryboardPanel {
  panelNumber: number;
  shotType: string;
  cameraAngle: string;
  visualDescription: string;
  dialogue: string;
  soundEffects: string;
  imagePrompt: string;
  imageUrl?: string;
  isGenerating?: boolean;
  error?: string;
}

export interface Storyboard {
  title: string;
  panels: StoryboardPanel[];
}

export interface VisualStyle {
  id: string;
  name: string;
  description: string;
  previewUrl: string;
}

export enum Tab {
  FlashcardGenerator,
  ImageStudio,
  VideoGenerator,
}

export interface Flashcard {
  term: string;
  definition: string;
}

export interface SavedFlashcardSet {
  name: string;
  cards: Flashcard[];
}

// This is a simplified type for the Veo operation object.
export interface VeoOperation {
  name: string;
  done: boolean;
  response?: {
    generatedVideos?: {
      video?: {
        uri: string;
      };
    }[];
  };
  error?: {
    message: string;
  };
}

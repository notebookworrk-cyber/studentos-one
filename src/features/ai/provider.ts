export interface AIRequest {
  prompt: string;
  context?: string;
  system?: string;
  signal?: AbortSignal;
}

export interface AIProvider {
  id: string;
  label: string;
  available(): Promise<boolean>;
  stream(request: AIRequest, onToken: (token: string) => void): Promise<string>;
}

export class NoProvider implements AIProvider {
  id = 'none';
  label = 'No provider configured';
  async available(): Promise<boolean> { return false; }
  async stream(_request: AIRequest): Promise<string> {
    throw new Error('No AI provider is configured. StudentOS ONE works fully without AI; add a local provider to enable assistant features.');
  }
}

export const provider = new NoProvider();

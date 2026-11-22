/** Tracks the newest user playback command so delayed API callbacks cannot override it. */
export class PlaybackIntent {
  private revision = 0;

  issue(): number {
    this.revision += 1;
    return this.revision;
  }

  isCurrent(revision: number): boolean {
    return revision === this.revision;
  }
}

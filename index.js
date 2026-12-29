// Host-side accounting for the dock. The presentation lives in client.js; this
// half only exposes a whole-session projection for the current conversation's
// WorkBuddy charges. It never reads credentials.
import { workbuddyUsageProjection } from './projection.js';

export const inject = ['sessionProjections'];

export async function apply(ctx) {
  await ctx.sessionProjections.register(workbuddyUsageProjection);
}

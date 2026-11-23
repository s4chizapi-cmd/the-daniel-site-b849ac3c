import { expect, it, vi } from "vitest";

const rpc = vi.hoisted(() => vi.fn());
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc } }));
import { communityMemberCountOptions } from "./community-stats";

it("uses the full eligible membership count, not recent message senders or online presence", async () => {
  rpc.mockResolvedValueOnce({ data: 170, error: null });
  const queryFn = communityMemberCountOptions.queryFn;
  if (typeof queryFn !== "function") throw new Error("Missing count query");
  const result = await queryFn({} as Parameters<typeof queryFn>[0]);
  expect(result).toBe(170);
  expect(rpc).toHaveBeenCalledWith("community_member_count");
});

it("does not present a failed membership lookup as zero members", async () => {
  rpc.mockResolvedValueOnce({ data: null, error: new Error("Unavailable") });
  const queryFn = communityMemberCountOptions.queryFn;
  if (typeof queryFn !== "function") throw new Error("Missing count query");
  await expect(queryFn({} as Parameters<typeof queryFn>[0])).rejects.toThrow("Unavailable");
});
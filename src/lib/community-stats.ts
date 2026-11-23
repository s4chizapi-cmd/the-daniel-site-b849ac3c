import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const communityMemberCountOptions = queryOptions({
  queryKey: ["community", "member-count"],
  staleTime: 30_000,
  refetchInterval: 60_000,
  queryFn: async () => {
    const { data, error } = await supabase.rpc("community_member_count");
    if (error) throw error;
    return data;
  },
});
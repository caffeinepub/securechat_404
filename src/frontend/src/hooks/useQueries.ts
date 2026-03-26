import type { Principal } from "@icp-sdk/core/principal";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ExternalBlob, type MessageInput } from "../backend";
import { useActor } from "./useActor";
import { useInternetIdentity } from "./useInternetIdentity";

export function useContacts() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery({
    queryKey: ["contacts", identity?.getPrincipal().toString()],
    queryFn: async () => {
      if (!actor || !identity) return [];
      const members = await actor.getMembers();
      const myPrincipal = identity.getPrincipal().toString();
      const others = members.filter((p) => p.toString() !== myPrincipal);
      const names = await Promise.all(
        others.map((p) => actor.getDisplayName(p)),
      );
      return others.map((p, i) => ({
        principal: p,
        displayName: names[i] ?? `${p.toString().slice(0, 8)}...`,
      }));
    },
    enabled: !!actor && !!identity && !isFetching,
    staleTime: 30_000,
    retry: 1,
    retryDelay: 1000,
  });
}

export function useMessages(otherPrincipal: Principal | null) {
  const { actor, isFetching } = useActor();

  return useQuery({
    queryKey: ["messages", otherPrincipal?.toString()],
    queryFn: async () => {
      if (!actor || !otherPrincipal) return [];
      return actor.getMessages(otherPrincipal);
    },
    enabled: !!actor && !!otherPrincipal && !isFetching,
    refetchInterval: 3000,
    staleTime: 0,
    retry: false,
  });
}

export function useSendMessage() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: MessageInput) => {
      if (!actor) throw new Error("Not connected");
      await actor.sendMessage(input);
    },
    onSuccess: (_, input) => {
      queryClient.invalidateQueries({
        queryKey: ["messages", input.recipient.toString()],
      });
    },
  });
}

export function useVerifyPin() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async ({
      messageId,
      pin,
    }: { messageId: bigint; pin: string }) => {
      if (!actor) throw new Error("Not connected");
      return actor.verifyMediaPin(messageId, pin);
    },
  });
}

export function useSaveProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  const { identity } = useInternetIdentity();

  return useMutation({
    mutationFn: async (displayName: string) => {
      if (!actor) throw new Error("Not connected");
      await actor.saveCallerUserProfile({ displayName });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["callerProfile", identity?.getPrincipal().toString()],
      });
    },
  });
}

export function useUploadMedia() {
  return {
    prepareMediaBlob: (bytes: Uint8Array<ArrayBuffer>) =>
      ExternalBlob.fromBytes(bytes),
  };
}

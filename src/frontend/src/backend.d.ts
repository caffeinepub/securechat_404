import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export type Time = bigint;
export interface Message {
    id: bigint;
    media?: ExternalBlob;
    content?: string;
    sender: Principal;
    mediaPinHash?: string;
    timestamp: Time;
    isMediaLocked: boolean;
}
export interface Profile {
    displayName: string;
}
export interface MessageInput {
    media?: ExternalBlob;
    content?: string;
    recipient: Principal;
    mediaPinHash?: string;
    isMediaLocked: boolean;
}
export interface ConversationId {
    user1: Principal;
    user2: Principal;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    getAllUsers(): Promise<Array<Profile>>;
    getCallerUserProfile(): Promise<Profile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getConversationId(user1: string, user2: string): Promise<ConversationId>;
    getDisplayName(user: Principal): Promise<string | null>;
    getMediaPinhash(messageId: bigint): Promise<string | null>;
    getMembers(): Promise<Array<Principal>>;
    getMessage(convoId: ConversationId, messageId: bigint): Promise<Message>;
    getMessages(other: Principal): Promise<Array<Message>>;
    getUserProfile(user: Principal): Promise<Profile | null>;
    isCallerAdmin(): Promise<boolean>;
    isDisplayNameTaken(displayName: string): Promise<boolean>;
    register(displayName: string): Promise<void>;
    saveCallerUserProfile(profile: Profile): Promise<void>;
    sendMessage(input: MessageInput): Promise<void>;
    verifyMediaPin(messageId: bigint, pin: string): Promise<boolean>;
}

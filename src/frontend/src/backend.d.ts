import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type Tag = string;
export interface Card {
    set: string;
    purchasePrice: number;
    dateAcquired?: string;
    tags: Array<Tag>;
    team: string;
    year: bigint;
    soldPrice?: number;
    sport: string;
    notes?: string;
    playerName: string;
    photo?: CardPhoto;
    cardNumber?: string;
    dateSold?: string;
    condition?: string;
}
export type CardPhoto = Uint8Array;
export type CardId = bigint;
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addCard(playerName: string, year: bigint, set: string, team: string, cardNumber: string | null, condition: string | null, purchasePrice: number, dateAcquired: string | null, soldPrice: number | null, notes: string | null, sport: string, tags: Array<Tag>, dateSold: string | null): Promise<CardId>;
    addCardPhoto(cardId: CardId, photo: CardPhoto): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    deleteCard(cardId: CardId): Promise<void>;
    getAllCards(): Promise<Array<[CardId, Card]>>;
    getCallerUserRole(): Promise<UserRole>;
    getCard(cardId: CardId): Promise<Card>;
    getCardTags(cardId: CardId): Promise<Array<Tag> | null>;
    isCallerAdmin(): Promise<boolean>;
    removeCardPhoto(cardId: CardId): Promise<void>;
    updateCard(cardId: CardId, updatedCard: Card): Promise<void>;
    updateCardTags(cardId: CardId, newTags: Array<Tag>): Promise<void>;
}

import {
  MatchSessionService,
  MatchSessionState,
  ProfileTag,
} from '../types/models';

function generateRoomCode(): string {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const digits = '23456789';
  const pick = (pool: string, count: number) =>
    Array.from({ length: count }, () =>
      pool.charAt(Math.floor(Math.random() * pool.length))
    ).join('');
  return `${pick(letters, 3)}-${pick(digits, 3)}`;
}

/**
 * Local "Telefonu Uzat" (pass-the-phone) implementation of MatchSessionService.
 * The interface is deliberately room-code aware so a realtime backend
 * (e.g. Firestore / WebSocket) can plug into MatchScreen without UI rewrites.
 */
export class LocalPassPhoneMatchService implements MatchSessionService {
  createSession(params: {
    playerOneName: string;
    playerTwoName: string;
    profileFilter: ProfileTag | 'hepsi';
    deckRecipeIds: string[];
    mode?: 'pass_phone' | 'online_room';
  }): MatchSessionState {
    return {
      config: {
        mode: params.mode ?? 'pass_phone',
        roomCode: generateRoomCode(),
        playerOneName: params.playerOneName.trim() || '1. Kişi',
        playerTwoName: params.playerTwoName.trim() || '2. Kişi',
        profileFilter: params.profileFilter,
        deckRecipeIds: params.deckRecipeIds,
      },
      playerOneLikes: [],
      playerTwoLikes: [],
      mutualMatchIds: [],
      status: 'player1',
    };
  }

  recordSwipe(
    session: MatchSessionState,
    player: 1 | 2,
    recipeId: string,
    liked: boolean
  ): MatchSessionState {
    const nextP1 =
      player === 1 && liked && !session.playerOneLikes.includes(recipeId)
        ? [...session.playerOneLikes, recipeId]
        : session.playerOneLikes;

    const nextP2 =
      player === 2 && liked && !session.playerTwoLikes.includes(recipeId)
        ? [...session.playerTwoLikes, recipeId]
        : session.playerTwoLikes;

    const nextSession: MatchSessionState = {
      ...session,
      playerOneLikes: nextP1,
      playerTwoLikes: nextP2,
    };

    return {
      ...nextSession,
      mutualMatchIds: this.computeMutualMatches(nextSession),
    };
  }

  computeMutualMatches(session: MatchSessionState): string[] {
    const p2Set = new Set(session.playerTwoLikes);
    return session.playerOneLikes.filter((id) => p2Set.has(id));
  }
}

export const matchSessionService: MatchSessionService =
  new LocalPassPhoneMatchService();

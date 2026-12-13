import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Conversation } from "../types/conversation";
import type { Message, Sender } from "../types/message";

type ChatStore = {
  conversations: Conversation[];
  activeConversationId: string | null;
  sender: Sender;

  createConversation: () => void;
  selectConversation: (id: string) => void;
  renameConversation: (id: string, name: string) => void;
  deleteConversation: (id: string) => void;
  addMessage: (text: string, sender: Sender) => void;
  setSender: (sender: Sender) => void;
  toggleSender: () => void;
};

const SHORT_ID_LENGTH = 8;
const MAX_NAME_LENGTH = 40;

function shortId(id: string) {
  return id.slice(0, SHORT_ID_LENGTH);
}

export const useChatStore = create<ChatStore>()(
  persist(
    (set, get) => ({
      conversations: [],
      activeConversationId: null,
      sender: "user",

      createConversation: () => {
        const id = crypto.randomUUID();

        const conversation: Conversation = {
          id,
          name: shortId(id),
          messages: [],
          createdAt: new Date().toISOString(),
        };

        set((state) => ({
          conversations: [...state.conversations, conversation],
          activeConversationId: id,
        }));
      },

      selectConversation: (id) => {
        const conversationExists = get().conversations.some(
          (conversation) => conversation.id === id,
        );

        if (!conversationExists) return;

        set({ activeConversationId: id });
      },

      renameConversation: (id, name) => {
        const cleanName = name.trim().slice(0, MAX_NAME_LENGTH);

        set((state) => ({
          conversations: state.conversations.map((conversation) =>
            conversation.id === id
              ? {
                  ...conversation,
                  name: cleanName || shortId(conversation.id),
                }
              : conversation,
          ),
        }));
      },

      deleteConversation: (id) => {
        set((state) => ({
          conversations: state.conversations.filter(
            (conversation) => conversation.id !== id,
          ),
          activeConversationId:
            state.activeConversationId === id
              ? null
              : state.activeConversationId,
        }));
      },

      addMessage: (text, sender) => {
        set((state) => {
          const activeId = state.activeConversationId;
          const cleanText = text.trim();

          if (!activeId || !cleanText) return state;

          const message: Message = {
            id: crypto.randomUUID(),
            text: cleanText,
            sender,
            createdAt: new Date().toISOString(),
          };

          return {
            conversations: state.conversations.map((conversation) =>
              conversation.id === activeId
                ? {
                    ...conversation,
                    messages: [...conversation.messages, message],
                  }
                : conversation,
            ),
          };
        });
      },

      setSender: (sender) => {
        set({ sender });
      },

      toggleSender: () => {
        set({ sender: get().sender === "user" ? "robot" : "user" });
      },
    }),
    {
      name: "chat-offline",
      partialize: (state) => ({ conversations: state.conversations }),
    },
  ),
);

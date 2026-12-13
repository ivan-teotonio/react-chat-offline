import { useState } from "react";
import { useChatStore } from "../stores/chatStore";
import { ConversationItem } from "./ConversationItem";

// Camadas: conteúdo 0 < input 10 < hambúrguer 30 < backdrop 40 < drawer 50.
export function Sidebar() {
  const [isOpen, setIsOpen] = useState(false);

  const conversations = useChatStore((state) => state.conversations);
  const activeConversationId = useChatStore(
    (state) => state.activeConversationId,
  );
  const createConversation = useChatStore((state) => state.createConversation);
  const selectConversation = useChatStore((state) => state.selectConversation);
  const renameConversation = useChatStore((state) => state.renameConversation);
  const deleteConversation = useChatStore((state) => state.deleteConversation);

  function handleCreate() {
    createConversation();
    setIsOpen(false);
  }

  function handleSelect(id: string) {
    selectConversation(id);
    setIsOpen(false);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Abrir conversas"
        aria-expanded={isOpen}
        aria-controls="conversation-sidebar"
        className="fixed top-4 left-4 z-30 rounded-lg border border-gray-200 bg-white p-2 text-gray-700 shadow-sm transition-colors hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 md:hidden"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          className="h-5 w-5"
        >
          <path d="M4 6h16" />
          <path d="M4 12h16" />
          <path d="M4 18h16" />
        </svg>
      </button>

      {isOpen && (
        <button
          type="button"
          tabIndex={-1}
          aria-label="Fechar conversas"
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
        />
      )}

      <nav
        id="conversation-sidebar"
        aria-label="Conversas"
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-gray-200 bg-white transition-[transform,visibility] duration-200 ${
          isOpen ? "visible translate-x-0" : "invisible -translate-x-full"
        } md:visible md:translate-x-0`}
      >
        <div className="border-b border-gray-100 p-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-gray-900">Conversas</h2>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Fechar conversas"
              className="rounded-md p-1.5 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 md:hidden"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                className="h-4 w-4"
              >
                <path d="M6 6l12 12" />
                <path d="M18 6L6 18" />
              </svg>
            </button>
          </div>

          <button
            type="button"
            onClick={handleCreate}
            aria-label="Criar nova conversa"
            className="mt-3 w-full rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            Nova conversa
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-2">
          {conversations.length === 0 ? (
            <p className="px-3 py-4 text-sm text-gray-500">Nenhuma conversa</p>
          ) : (
            <ul className="flex flex-col gap-1">
              {conversations.map((conversation) => (
                <ConversationItem
                  key={conversation.id}
                  conversation={conversation}
                  isActive={conversation.id === activeConversationId}
                  onSelect={handleSelect}
                  onRename={renameConversation}
                  onDelete={deleteConversation}
                />
              ))}
            </ul>
          )}
        </div>
      </nav>
    </>
  );
}

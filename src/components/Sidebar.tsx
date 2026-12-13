import { useChatStore } from "../stores/chatStore";
import { ConversationItem } from "./ConversationItem";

export function Sidebar() {
  const conversations = useChatStore((state) => state.conversations);
  const activeConversationId = useChatStore(
    (state) => state.activeConversationId,
  );
  const createConversation = useChatStore((state) => state.createConversation);
  const selectConversation = useChatStore((state) => state.selectConversation);
  const renameConversation = useChatStore((state) => state.renameConversation);
  const deleteConversation = useChatStore((state) => state.deleteConversation);

  return (
    <nav
      aria-label="Conversas"
      className="fixed inset-y-0 left-0 hidden w-72 flex-col border-r border-gray-200 bg-white md:flex"
    >
      <div className="border-b border-gray-100 p-4">
        <h2 className="text-sm font-semibold text-gray-900">Conversas</h2>

        <button
          type="button"
          onClick={createConversation}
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
                onSelect={selectConversation}
                onRename={renameConversation}
                onDelete={deleteConversation}
              />
            ))}
          </ul>
        )}
      </div>
    </nav>
  );
}

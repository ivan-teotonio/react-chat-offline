import { EmptyState } from "./components/EmptyState";
import { InputCard } from "./components/InputCard";
import { MessageList } from "./components/MessageList";
import { Sidebar } from "./components/Sidebar";
import { useChatStore } from "./stores/chatStore";

export default function App() {
  const conversations = useChatStore((state) => state.conversations);
  const activeConversationId = useChatStore(
    (state) => state.activeConversationId,
  );
  const addMessage = useChatStore((state) => state.addMessage);

  const activeConversation = conversations.find(
    (conversation) => conversation.id === activeConversationId,
  );
  const hasActiveConversation = Boolean(activeConversation);
  const messages = activeConversation?.messages ?? [];

  return (
    <div className="min-h-screen bg-brown-50 md:pl-72">
      <Sidebar />

      <main className="mx-auto max-w-2xl px-4 pt-16 pb-40 sm:pb-28 md:pt-8">
        {!hasActiveConversation ? (
          <EmptyState message="Crie ou selecione uma conversa" />
        ) : messages.length === 0 ? (
          <EmptyState message="Nenhuma mensagem ainda" />
        ) : (
          <MessageList messages={messages} />
        )}
      </main>

      <InputCard onSend={addMessage} disabled={!hasActiveConversation} />
    </div>
  );
}

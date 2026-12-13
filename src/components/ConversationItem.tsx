import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import type { Conversation } from "../types/conversation";

type ConversationItemProps = {
  conversation: Conversation;
  isActive: boolean;
  onSelect: (id: string) => void;
  onRename: (id: string, name: string) => void;
  onDelete: (id: string) => void;
};

const MAX_NAME_LENGTH = 40;

export function ConversationItem({
  conversation,
  isActive,
  onSelect,
  onRename,
  onDelete,
}: ConversationItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftName, setDraftName] = useState(conversation.name);
  const cancelRef = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing) {
      inputRef.current?.select();
    }
  }, [isEditing]);

  function startEditing() {
    cancelRef.current = false;
    setDraftName(conversation.name);
    setIsEditing(true);
  }

  function commitName() {
    setIsEditing(false);
    onRename(conversation.id, draftName);
  }

  function handleBlur() {
    if (cancelRef.current) {
      cancelRef.current = false;
      return;
    }

    commitName();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      event.currentTarget.blur();
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      cancelRef.current = true;
      setIsEditing(false);
    }
  }

  return (
    <li
      className={`group flex items-center gap-1 rounded-lg pr-1 transition-colors ${
        isActive ? "bg-blue-50" : "hover:bg-gray-100"
      }`}
    >
      {isEditing ? (
        <input
          ref={inputRef}
          type="text"
          value={draftName}
          maxLength={MAX_NAME_LENGTH}
          aria-label="Nome da conversa"
          onChange={(event) => setDraftName(event.target.value)}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          className="m-1 min-w-0 flex-1 rounded-md border border-blue-600 bg-white px-2 py-1 text-sm text-gray-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        />
      ) : (
        <>
          <button
            type="button"
            onClick={() => onSelect(conversation.id)}
            title={conversation.name}
            aria-current={isActive ? "true" : undefined}
            className={`min-w-0 flex-1 truncate rounded-lg px-3 py-2 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
              isActive
                ? "font-medium text-blue-700"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            {conversation.name}
          </button>

          <div className="flex shrink-0 items-center gap-0.5 transition-opacity md:opacity-0 md:group-focus-within:opacity-100 md:group-hover:opacity-100">
            <button
              type="button"
              onClick={startEditing}
              aria-label={`Renomear conversa ${conversation.name}`}
              title="Renomear"
              className="rounded-md p-1.5 text-gray-400 transition-colors hover:bg-gray-200 hover:text-gray-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
              >
                <path d="M12 20h9" />
                <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
              </svg>
            </button>

            <button
              type="button"
              onClick={() => onDelete(conversation.id)}
              aria-label={`Excluir conversa ${conversation.name}`}
              title="Excluir"
              className="rounded-md p-1.5 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
              >
                <path d="M3 6h18" />
                <path d="M8 6V4h8v2" />
                <path d="M19 6l-1 14H6L5 6" />
                <path d="M10 11v6" />
                <path d="M14 11v6" />
              </svg>
            </button>
          </div>
        </>
      )}
    </li>
  );
}

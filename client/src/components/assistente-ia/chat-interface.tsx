import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ChatMessage, ChatMessageProps } from "./chat-message";
import { Send, Trash2, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface Message {
  id?: number;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export default function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Olá! Sou Novus Jus IA, seu Assistente Jurídico Virtual aprimorado com o modelo virtuoso-large. Estou atualizado com conhecimentos jurídicos até abril de 2025 e preparado para fornecer respostas mais detalhadas e precisas sobre questões jurídicas brasileiras. Como posso ajudar você hoje?",
      timestamp: new Date().toLocaleTimeString(),
    },
  ]);
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Função para ajustar automaticamente a altura do textarea
  const adjustTextareaHeight = () => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = "auto";
      textarea.style.height = `${Math.min(textarea.scrollHeight, 150)}px`;
    }
  };

  // Ajustar a altura do textarea quando o input muda
  useEffect(() => {
    adjustTextareaHeight();
  }, [input]);

  // Rolar para a última mensagem quando há novas mensagens
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Lidar com feedback
  const handleFeedbackGiven = (messageId: number, feedback: string) => {
    console.log(`Feedback registrado para mensagem ${messageId}: ${feedback}`);
  };

  // Mutação para enviar mensagem ao backend
  const sendMessageMutation = useMutation({
    mutationFn: async (message: string) => {
      const response = await apiRequest(
        "POST",
        "/api/assistente-ia/chat",
        { message }
      );
      return response.json();
    },
    onMutate: (message) => {
      // Otimisticamente atualizar a UI
      const timestamp = new Date().toLocaleTimeString();
      setMessages((prev) => [
        ...prev,
        { role: "user", content: message, timestamp },
        { role: "assistant", content: "", timestamp: timestamp },
      ]);
      setInput("");
    },
    onSuccess: (data) => {
      // Atualizar a última mensagem com a resposta real
      setMessages((prev) => {
        const newMessages = [...prev];
        const lastIndex = newMessages.length - 1;
        
        if (lastIndex >= 0 && newMessages[lastIndex].role === "assistant") {
          newMessages[lastIndex] = {
            ...newMessages[lastIndex],
            content: data.message,
            id: data.conversaId // Adicionar o ID da conversa retornado pelo backend
          };
        }
        
        return newMessages;
      });
    },
    onError: (error) => {
      // Remover mensagem de resposta temporária e mostrar erro
      setMessages((prev) => prev.slice(0, -1));
      
      toast({
        title: "Erro ao enviar mensagem",
        description: "Não foi possível obter resposta do assistente. Tente novamente.",
        variant: "destructive",
      });
    },
  });

  // Processar envio de mensagem
  const handleSendMessage = () => {
    if (!input.trim()) return;
    
    const userMessage = input.trim();
    sendMessageMutation.mutate(userMessage);
  };

  // Limpar histórico de conversa
  const handleClearChat = () => {
    setMessages([
      {
        role: "assistant",
        content: "Olá! Sou Novus Jus IA, seu Assistente Jurídico Virtual aprimorado com o modelo virtuoso-large. Estou atualizado com conhecimentos jurídicos até abril de 2025 e preparado para fornecer respostas mais detalhadas e precisas sobre questões jurídicas brasileiras. Como posso ajudar você hoje?",
        timestamp: new Date().toLocaleTimeString(),
      },
    ]);
  };

  // Lidar com envio ao pressionar Enter (com Shift+Enter para nova linha)
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="flex flex-col h-full w-full overflow-hidden bg-slate-800 rounded-lg border border-slate-700">
      {/* Cabeçalho */}
      <div className="flex items-center justify-between p-4 border-b border-slate-700 bg-slate-900">
        <div className="flex items-center gap-2">
          <div className="h-2 w-2 bg-green-500 rounded-full"></div>
          <h2 className="text-lg font-medium text-white">Novus Jus IA</h2>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={handleClearChat}
          title="Limpar conversa"
          className="text-white hover:bg-slate-700"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>

      {/* Área de mensagens */}
      <ScrollArea className="flex-1 p-0 h-[calc(100vh-240px)]">
        <div className="divide-y">
          {messages.map((message, index) => (
            <ChatMessage
              key={index}
              role={message.role}
              content={message.content}
              timestamp={message.timestamp}
              messageId={message.id}
              onFeedbackGiven={handleFeedbackGiven}
              isLoading={
                index === messages.length - 1 &&
                message.role === "assistant" &&
                !message.content &&
                sendMessageMutation.isPending
              }
            />
          ))}
          <div ref={messagesEndRef} />
        </div>
      </ScrollArea>

      {/* Formulário de entrada */}
      <div className="p-4 border-t border-slate-700 bg-slate-900">
        <div className="flex items-end gap-2">
          <div className="flex-1 relative">
            <Textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Digite sua pergunta jurídica..."
              className="resize-none min-h-[40px] max-h-[150px] py-3 pr-12 bg-slate-800 text-white border-slate-700 focus-visible:ring-slate-500"
            />
            <Button
              type="submit"
              size="icon"
              className="absolute bottom-1 right-1 bg-blue-600 hover:bg-blue-700"
              onClick={handleSendMessage}
              disabled={!input.trim() || sendMessageMutation.isPending}
            >
              {sendMessageMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>
        <p className="text-xs text-white/70 mt-2">
          Este assistente fornece informações jurídicas gerais, mas não substitui a consultoria jurídica profissional.
        </p>
      </div>
    </div>
  );
}
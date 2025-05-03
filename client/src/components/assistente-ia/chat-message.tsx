import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { User, MessageCircle, ThumbsUp, ThumbsDown, Minus } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { Button } from "@/components/ui/button";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

// Modelo atualizado para assistente de alto desempenho
const MODEL_INFO = "virtuoso-large (2025)";

export interface ChatMessageProps {
  role: "user" | "assistant";
  content: string;
  timestamp?: string;
  isLoading?: boolean;
  messageId?: number;
  onFeedbackGiven?: (messageId: number, feedback: string) => void;
}

export function ChatMessage({ 
  role, 
  content, 
  timestamp,
  isLoading = false,
  messageId,
  onFeedbackGiven
}: ChatMessageProps) {
  const isUser = role === "user";
  const { toast } = useToast();
  const [feedbackGiven, setFeedbackGiven] = useState<string | null>(null);
  
  // Mutação para enviar feedback
  const sendFeedbackMutation = useMutation({
    mutationFn: async ({ conversaId, feedback }: { conversaId: number, feedback: string }) => {
      const response = await apiRequest(
        "POST",
        "/api/assistente-ia/feedback",
        { 
          conversaId,
          feedback: feedback === "positivo" ? "positivo" : feedback === "negativo" ? "negativo" : "neutro"
        }
      );
      return response.json();
    },
    onSuccess: (data, variables) => {
      setFeedbackGiven(variables.feedback);
      if (onFeedbackGiven) {
        onFeedbackGiven(variables.conversaId, variables.feedback);
      }
      toast({
        title: "Feedback registrado",
        description: "Obrigado por nos ajudar a melhorar o assistente!",
        variant: "default",
      });
    },
    onError: (error) => {
      toast({
        title: "Erro ao registrar feedback",
        description: "Não foi possível registrar seu feedback. Tente novamente mais tarde.",
        variant: "destructive",
      });
    }
  });
  
  // Função para enviar feedback
  const handleFeedback = (feedback: string) => {
    if (!messageId) return;
    
    sendFeedbackMutation.mutate({
      conversaId: messageId,
      feedback
    });
  };
  
  return (
    <div className={cn(
      "flex w-full gap-4 p-4 md:p-6 border-slate-600",
      isUser ? "bg-slate-700" : "bg-slate-800"
    )}>
      <Avatar className={cn(
        "h-8 w-8",
        isUser ? "bg-blue-600 text-white" : "bg-emerald-600 text-white"
      )}>
        <AvatarFallback>
          {isUser ? <User className="h-4 w-4" /> : <MessageCircle className="h-4 w-4" />}
        </AvatarFallback>
      </Avatar>
      
      <div className="flex-1 space-y-2">
        <div className="flex items-center gap-2">
          <p className="font-medium leading-none text-white">
            {isUser ? "Você" : "Novus Jus IA"}
          </p>
          {!isUser && (
            <p className="text-xs text-emerald-400/80 font-medium">
              {MODEL_INFO}
            </p>
          )}
          {timestamp && (
            <p className="text-xs text-white/70">
              {timestamp}
            </p>
          )}
        </div>
        
        <div className="prose-sm prose-p:leading-relaxed prose-pre:p-0">
          {isLoading ? (
            <div className="flex items-center space-x-2">
              <div className="h-2 w-2 animate-bounce rounded-full bg-white/50"></div>
              <div className="h-2 w-2 animate-bounce rounded-full bg-white/50" style={{ animationDelay: "0.2s" }}></div>
              <div className="h-2 w-2 animate-bounce rounded-full bg-white/50" style={{ animationDelay: "0.4s" }}></div>
            </div>
          ) : (
            <div className="prose prose-sm max-w-none text-white 
              prose-headings:text-white 
              prose-p:text-white 
              prose-strong:text-cyan-300 
              prose-em:text-yellow-200
              prose-a:text-blue-300
              prose-ol:text-white 
              prose-ol:marker:text-cyan-400
              prose-ul:text-white
              prose-li:text-white
              prose-li:marker:text-cyan-400
              prose-code:text-emerald-300
              prose-blockquote:text-blue-200
              prose-blockquote:border-blue-500
              prose-hr:border-slate-600">
              <ReactMarkdown>
                {content}
              </ReactMarkdown>
            </div>
          )}
          
          {/* Botões de feedback - apenas para mensagens do assistente e que não estejam carregando */}
          {!isUser && !isLoading && messageId && (
            <div className="flex items-center space-x-2 mt-4">
              <p className="text-xs text-white/70 mr-2">
                Esta resposta foi útil?
              </p>
              <Button
                variant="outline"
                size="icon"
                className={cn(
                  "h-6 w-6 rounded-full",
                  feedbackGiven === "positivo" ? "bg-green-700 text-white" : "bg-slate-700 text-white"
                )}
                onClick={() => handleFeedback("positivo")}
                disabled={!!feedbackGiven || sendFeedbackMutation.isPending}
                title="Resposta útil"
              >
                <ThumbsUp className="h-3 w-3" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className={cn(
                  "h-6 w-6 rounded-full",
                  feedbackGiven === "neutro" ? "bg-yellow-700 text-white" : "bg-slate-700 text-white"
                )}
                onClick={() => handleFeedback("neutro")}
                disabled={!!feedbackGiven || sendFeedbackMutation.isPending}
                title="Resposta parcialmente útil"
              >
                <Minus className="h-3 w-3" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className={cn(
                  "h-6 w-6 rounded-full",
                  feedbackGiven === "negativo" ? "bg-red-700 text-white" : "bg-slate-700 text-white"
                )}
                onClick={() => handleFeedback("negativo")}
                disabled={!!feedbackGiven || sendFeedbackMutation.isPending}
                title="Resposta não útil"
              >
                <ThumbsDown className="h-3 w-3" />
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
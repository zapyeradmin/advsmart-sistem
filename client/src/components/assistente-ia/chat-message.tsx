import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { User, MessageCircle } from "lucide-react";
import ReactMarkdown from "react-markdown";

export interface ChatMessageProps {
  role: "user" | "assistant";
  content: string;
  timestamp?: string;
  isLoading?: boolean;
}

export function ChatMessage({ 
  role, 
  content, 
  timestamp,
  isLoading = false
}: ChatMessageProps) {
  const isUser = role === "user";
  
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
            {isUser ? "Você" : "Assistente Jurídico"}
          </p>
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
        </div>
      </div>
    </div>
  );
}
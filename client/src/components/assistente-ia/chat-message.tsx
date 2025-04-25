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
      "flex w-full gap-4 p-4 md:p-6",
      isUser ? "bg-muted/30" : "bg-background"
    )}>
      <Avatar className={cn(
        "h-8 w-8",
        isUser ? "bg-accent text-accent-foreground" : "bg-primary/10 text-primary"
      )}>
        <AvatarFallback>
          {isUser ? <User className="h-4 w-4" /> : <MessageCircle className="h-4 w-4" />}
        </AvatarFallback>
      </Avatar>
      
      <div className="flex-1 space-y-2">
        <div className="flex items-center gap-2">
          <p className="font-medium leading-none text-foreground">
            {isUser ? "Você" : "Assistente Jurídico"}
          </p>
          {timestamp && (
            <p className="text-xs text-muted-foreground">
              {timestamp}
            </p>
          )}
        </div>
        
        <div className="prose-sm prose-p:leading-relaxed prose-pre:p-0">
          {isLoading ? (
            <div className="flex items-center space-x-2">
              <div className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground/50"></div>
              <div className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground/50" style={{ animationDelay: "0.2s" }}></div>
              <div className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground/50" style={{ animationDelay: "0.4s" }}></div>
            </div>
          ) : (
            <ReactMarkdown 
              className="text-sm prose max-w-none prose-headings:text-foreground prose-p:text-foreground prose-strong:text-foreground prose-code:text-foreground"
            >
              {content}
            </ReactMarkdown>
          )}
        </div>
      </div>
    </div>
  );
}
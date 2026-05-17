import React from "react";
import { motion } from "motion/react";
import { Message } from "../types";
import { Bot, User } from "lucide-react";

interface MessageBubbleProps {
  message: Message;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isAssistant = message.role === 'assistant';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex w-full mb-6 ${isAssistant ? 'justify-start' : 'justify-end'}`}
    >
      <div className={`flex max-w-[85%] md:max-w-[70%] ${isAssistant ? 'flex-row' : 'flex-row-reverse'}`}>
        <div className={`flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center m-2 ${
          isAssistant ? 'bg-primary/20 text-primary' : 'bg-foreground/10 text-foreground'
        }`}>
          {isAssistant ? <Bot size={20} /> : <User size={20} />}
        </div>
        
        <div className={`px-4 py-3 rounded-2xl ${
          isAssistant 
            ? 'glass text-foreground rounded-tl-none' 
            : 'bg-primary text-primary-foreground rounded-tr-none'
        }`}>
          <p className="text-sm md:text-base whitespace-pre-wrap leading-relaxed">
            {message.text}
          </p>
          <span className="text-[10px] opacity-40 mt-2 block">
            {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
      </div>
    </motion.div>
  );
};

export default MessageBubble;

import { Bot, User } from "lucide-react";

const ChatMessage = ( { message } ) =>
{
    const isUser = message.role === "user";

    return (
        <div
            className={ `flex gap-3 mb-6 ${ isUser ? "justify-end" : "justify-start"
                }` }
        >
            { !isUser && (
                <div className="w-9 h-9 rounded-xl bg-[#382418] text-[#F2E8DA] flex items-center justify-center shrink-0">
                    <Bot size={ 19 } />
                </div>
            ) }

            <div
                className={ `max-w-[75%] rounded-2xl px-5 py-4 ${ isUser
                    ? "bg-[#382418] text-[#F2E8DA] rounded-br-sm"
                    : "bg-white/60 backdrop-blur-xl border border-[#382418]/10 text-[#382418] rounded-bl-sm"
                    }` }
            >
                <p className="text-sm leading-7 whitespace-pre-wrap">
                    { message.content }
                </p>
            </div>

            { isUser && (
                <div className="w-9 h-9 rounded-xl bg-[#8EC5FF] text-[#382418] flex items-center justify-center shrink-0">
                    <User size={ 19 } />
                </div>
            ) }
        </div>
    );
};

export default ChatMessage;

import { Bot, User } from "lucide-react";

const ChatMessage = ( { message } ) =>
{
    const isUser = message.role === "user";

    return (
        <div
            className={ `
                flex w-full min-w-0 items-end gap-2 sm:gap-3
                mb-4 sm:mb-6
                ${ isUser ? "justify-end" : "justify-start" }
            `}
        >
            { !isUser && (
                <div className="
                    flex h-8 w-8 sm:h-9 sm:w-9 shrink-0
                    items-center justify-center
                    rounded-xl bg-[#382418] text-[#F2E8DA]
                ">
                    <Bot size={ 18 } />
                </div>
            ) }

            <div
                className={ `
                    min-w-0 max-w-[88%] sm:max-w-[80%]
                    rounded-2xl
                    px-3.5 py-3 sm:px-5 sm:py-4
                    ${ isUser
                        ? "bg-[#382418] text-[#F2E8DA] rounded-br-sm"
                        : "bg-white/60 backdrop-blur-xl border border-[#382418]/10 text-[#382418] rounded-bl-sm"
                    }
                `}
            >
                <p className="
                    text-[13px] sm:text-sm
                    leading-6 sm:leading-7
                    whitespace-pre-wrap break-words
                ">
                    { message.content }
                </p>
            </div>

            { isUser && (
                <div className="
                    flex h-8 w-8 sm:h-9 sm:w-9 shrink-0
                    items-center justify-center
                    rounded-xl bg-[#8EC5FF] text-[#382418]
                ">
                    <User size={ 18 } />
                </div>
            ) }
        </div>
    );
};

export default ChatMessage;

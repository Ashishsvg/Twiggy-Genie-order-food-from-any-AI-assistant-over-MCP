import { useState } from "react";
import { ArrowUp, Paperclip } from "lucide-react";

export default function ChatInput ( { onSend, disabled = false } )
{
    const [ message, setMessage ] = useState( "" );

    const handleSubmit = ( e ) =>
    {
        e.preventDefault();

        const trimmed = message.trim();

        if ( !trimmed || disabled ) return;

        onSend( trimmed );
        setMessage( "" );
    };

    return (
        <form
            onSubmit={ handleSubmit }
            className="w-full max-w-3xl mx-auto"
        >
            <div className="flex items-end gap-3
        rounded-2xl p-3 sm:p-4
        bg-white/65 backdrop-blur-2xl
        border border-white/80
        shadow-[0_8px_35px_rgba(56,36,24,0.08)]
        focus-within:border-[#8EC5FF] transition"
            >
                <button
                    type="button"
                    className="p-2 text-[#806F61]
            hover:text-[#382418] transition"
                >
                    <Paperclip size={ 19 } />
                </button>

                <textarea
                    rows={ 1 }
                    value={ message }
                    onChange={ ( e ) => setMessage( e.target.value ) }
                    onKeyDown={ ( e ) =>
                    {
                        if ( e.key === "Enter" && !e.shiftKey )
                        {
                            e.preventDefault();
                            handleSubmit( e );
                        }
                    } }
                    placeholder="Tell Twiggy what you're craving..."
                    disabled={ disabled }
                    className="flex-1 resize-none bg-transparent
            outline-none text-sm text-[#382418]
            placeholder:text-[#806F61]/70
            py-2 max-h-32"
                />

                <button
                    type="submit"
                    disabled={ !message.trim() || disabled }
                    className="w-10 h-10 shrink-0 rounded-xl
            bg-[#8EC5FF] text-[#382418]
            flex items-center justify-center
            hover:bg-[#A7D2FF] transition
            disabled:opacity-40 disabled:cursor-not-allowed"
                >
                    <ArrowUp size={ 20 } />
                </button>
            </div>

            <p className="text-center text-[10px] text-[#806F61] mt-3">
                Twiggy can make mistakes. Review your order before confirming.
            </p>
        </form>
    );
}
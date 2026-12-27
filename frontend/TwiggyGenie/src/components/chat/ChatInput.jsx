
import { useState, useRef, useEffect } from "react";
import { ArrowUp } from "lucide-react";

export default function ChatInput ( { onSend, disabled = false } )
{
    const [ message, setMessage ] = useState( "" );
    const textareaRef = useRef( null );

    // Automatically resize textarea as the user types
    useEffect( () =>
    {
        const textarea = textareaRef.current;

        if ( !textarea ) return;

        textarea.style.height = "auto";
        textarea.style.height = `${ Math.min( textarea.scrollHeight, 120 ) }px`;
    }, [ message ] );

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
            className="mx-auto w-full max-w-3xl"
        >
            <div className="
                flex items-end gap-2 sm:gap-3
                rounded-2xl
                border border-white/80
                bg-white/65 backdrop-blur-2xl
                p-2.5 sm:p-3
                shadow-[0_8px_35px_rgba(56,36,24,0.08)]
                transition
                focus-within:border-[#8EC5FF]
            ">

                <textarea
                    ref={ textareaRef }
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
                    className="
                        min-w-0 flex-1 resize-none
                        bg-transparent outline-none
                        px-2 py-2
                        text-sm leading-6 text-[#382418]
                        placeholder:text-[#806F61]/70
                        max-h-[120px] overflow-y-auto
                        disabled:opacity-50
                    "
                />

                <button
                    type="submit"
                    disabled={ !message.trim() || disabled }
                    aria-label="Send message"
                    className="
                        flex h-10 w-10 shrink-0 items-center justify-center
                        rounded-xl
                        bg-[#8EC5FF] text-[#382418]
                        transition hover:bg-[#A7D2FF]
                        disabled:cursor-not-allowed disabled:opacity-40
                    "
                >
                    <ArrowUp size={ 20 } />
                </button>
            </div>
        </form>
    );
}
    
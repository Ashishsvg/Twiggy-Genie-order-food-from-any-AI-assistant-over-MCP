
import { useState, useEffect, useRef } from "react";

import ChatMessage from "./ChatMessage";
import ChatInput from "./ChatInput";
import WelcomeScreen from "./WelcomeScreen";

import { sendMessageToAgent } from "../../services/agentService";
import { useAuth } from "../../context/AuthContext";

const ChatWindow = () =>
{
    const { loading: authLoading, token } = useAuth();

    const [ messages, setMessages ] = useState( [] );
    const [ interactionId, setInteractionId ] = useState( null );
    const [ sending, setSending ] = useState( false );
    const [ error, setError ] = useState( "" );

    const messagesEndRef = useRef( null );

    useEffect( () =>
    {
        messagesEndRef.current?.scrollIntoView( {
            behavior: "smooth",
            block: "end",
        } );
    }, [ messages, sending ] );

    const handleSend = async ( text ) =>
    {
        const message = text.trim();

        if ( !message || sending || !token ) return;

        const userMessage = {
            id: Date.now(),
            role: "user",
            content: message,
        };

        setMessages( ( prev ) => [ ...prev, userMessage ] );
        setSending( true );
        setError( "" );

        try
        {
            const data = await sendMessageToAgent(
                message,
                interactionId
            );

            setInteractionId( data.interactionId || interactionId );

            setMessages( ( prev ) => [
                ...prev,
                {
                    id: Date.now() + 1,
                    role: "assistant",
                    content: data.reply || "I couldn't generate a response.",
                    executedTools: data.executedTools || [],
                },
            ] );
        } catch ( err )
        {
            setError(
                err.response?.data?.message ||
                "Something went wrong. Please try again."
            );
        } finally
        {
            setSending( false );
        }
    };

    const handleNewConversation = () =>
    {
        setMessages( [] );
        setInteractionId( null );
        setError( "" );
    };

    if ( authLoading )
    {
        return (
            <div className="flex-1 min-h-0 flex items-center justify-center text-[#806F61]">
                Preparing your Twiggy session...
            </div>
        );
    }

    return (
        <div className="flex flex-1 min-h-0 min-w-0 flex-col overflow-hidden">

            {/* Scrollable conversation */ }
            <div className="
                flex-1 min-h-0 min-w-0
                overflow-y-auto overflow-x-hidden
                px-3 py-5
                sm:px-5 sm:py-6
                md:px-10 md:py-8
                overscroll-contain
            ">

                { messages.length === 0 ? (
                    <WelcomeScreen onSelect={ handleSend } />
                ) : (
                    <div className="mx-auto w-full max-w-3xl">
                        { messages.map( ( message ) => (
                            <ChatMessage
                                key={ message.id }
                                message={ message }
                            />
                        ) ) }
                    </div>
                ) }

                { sending && (
                    <div className="mx-auto mt-4 w-full max-w-3xl text-sm text-[#806F61] animate-pulse">
                        Twiggy is thinking...
                    </div>
                ) }

                { error && (
                    <div className="mx-auto mt-4 w-full max-w-3xl rounded-xl bg-red-50 p-3 text-sm text-red-700">
                        { error }
                    </div>
                ) }

                <div ref={ messagesEndRef } />
            </div>

            {/* Fixed composer section */ }
            <div className="
                shrink-0 w-full
                border-t border-[#382418]/5
                bg-[#F2E8DA]/70
                px-3 pt-3 pb-2
                sm:px-5
                md:px-8
            ">
                <div className="mx-auto w-full max-w-3xl">
                    <ChatInput
                        onSend={ handleSend }
                        disabled={ sending || authLoading || !token }
                    />

                    <p className="mt-2 text-center text-[10px] leading-relaxed text-[#806F61] sm:text-xs">
                        Twiggy Genie can make mistakes. Check your order before confirming.
                    </p>
                </div>
            </div>

        </div>
    );
};

export default ChatWindow;

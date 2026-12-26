import { useState } from "react";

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
            <div className="flex-1 flex items-center justify-center text-[#806F61]">
                Preparing your Twiggy session...
            </div>
        );
    }

    return (
        <div className="flex flex-col flex-1 min-h-0">
            <div className="flex-1 overflow-y-auto px-5 md:px-10 py-8">
                { messages.length === 0 ? (
                    <WelcomeScreen onSelect={ handleSend } />
                ) : (
                    <div className="max-w-3xl mx-auto">
                        { messages.map( ( message ) => (
                            <ChatMessage
                                key={ message.id }
                                message={ message }
                            />
                        ) ) }
                    </div>
                ) }

                { sending && (
                    <div className="max-w-3xl mx-auto text-sm text-[#806F61] animate-pulse">
                        Twiggy is thinking...
                    </div>
                ) }

                { error && (
                    <div className="max-w-3xl mx-auto mt-4 text-sm text-red-700">
                        { error }
                    </div>
                ) }
            </div>

            <div className="shrink-0">
                <ChatInput
                    onSend={ handleSend }
                    disabled={ sending || authLoading || !token }
                />
                <p className="text-center text-xs text-[#806F61] pb-3">
                    Twiggy Genie can make mistakes. Check your order before confirming.
                </p>
            </div>
        </div>
    );
};

export default ChatWindow;
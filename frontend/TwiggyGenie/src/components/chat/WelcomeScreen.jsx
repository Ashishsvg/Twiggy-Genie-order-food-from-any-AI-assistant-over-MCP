
import { Sparkles } from "lucide-react";
import SuggestionChips from "./SuggestionChips";

export default function WelcomeScreen ( { onSelect } )
{
    return (
        <div className="
            flex min-h-full w-full
            items-center justify-center
            px-2 py-8 sm:px-5 sm:py-10
        ">
            <div className="w-full max-w-2xl text-center">

                <div className="
                    mx-auto mb-5 sm:mb-7
                    flex h-12 w-12 sm:h-14 sm:w-14
                    items-center justify-center
                    rounded-2xl bg-[#382418]
                    shadow-xl shadow-[#382418]/10
                ">
                    <Sparkles
                        size={ 23 }
                        className="text-[#8EC5FF]"
                    />
                </div>

                <p className="
                    mb-4 sm:mb-5
                    text-[10px] sm:text-xs
                    font-semibold uppercase
                    tracking-[0.2em]
                    text-[#806F61]
                ">
                    Welcome to Twiggy
                </p>

                <h1 className="
                    text-[2.35rem] leading-[1.08]
                    sm:text-5xl md:text-6xl
                    font-medium tracking-[-0.055em]
                    text-[#382418]
                ">
                    What sounds
                    <br />
                    <span className="italic font-normal">
                        delicious today?
                    </span>
                </h1>

                <p className="
                    mx-auto mt-4 sm:mt-6
                    max-w-md
                    px-2
                    text-[13px] sm:text-base
                    leading-relaxed
                    text-[#806F61]
                ">
                    Tell me what you're craving. I'll find the right
                    restaurant, explore the menu and help you order.
                </p>

                <div className="mt-5 sm:mt-7">
                    <SuggestionChips onSelect={ onSelect } />
                </div>

            </div>
        </div>
    );
}

import { Sparkles } from "lucide-react";
import SuggestionChips from "./SuggestionChips";

export default function WelcomeScreen ( { onSelect } )
{
    return (
        <div className="flex-1 flex items-center justify-center
      px-5 py-10">

            <div className="max-w-2xl w-full text-center">

                <div className="w-14 h-14 mx-auto mb-7
          rounded-2xl bg-[#382418]
          flex items-center justify-center
          shadow-xl shadow-[#382418]/10">
                    <Sparkles size={ 25 } className="text-[#8EC5FF]" />
                </div>

                <p className="text-xs uppercase tracking-[0.22em]
          font-semibold text-[#806F61] mb-5">
                    Welcome to Twiggy
                </p>

                <h1 className="text-4xl sm:text-5xl md:text-6xl
          font-medium tracking-[-0.055em]
          leading-[1.08] text-[#382418]">
                    What sounds
                    <br />
                    <span className="italic font-normal">
                        delicious today?
                    </span>
                </h1>

                <p className="mt-6 text-sm sm:text-base
          text-[#806F61] max-w-md mx-auto leading-relaxed">
                    Tell me what you're craving. I'll find the right
                    restaurant, explore the menu and help you order.
                </p>

                <SuggestionChips onSelect={ onSelect } />

            </div>
        </div>
    );
}
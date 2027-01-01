import { useState } from "react";
import { Trophy, Check, X } from "lucide-react";
import { playFoley } from "./foley";
import { photo } from "./Studio";

const rounds = {
  burger: [
    ["patty-crispy", "sauce-ranch", "veg-pickles"],
    ["patty-iraqi", "cheese-cheddar", "veg-jalapeno"],
    ["patty-grilled", "sauce-honey", "veg-lettuce", "veg-tomato"],
  ],
  pizza: [
    ["pt-chicken", "pt-mushroom", "pt-pepper"],
    ["pt-basil", "pt-tomato", "pc-four"],
    ["pt-jalapeno", "pt-olive", "ps-bbq", "pt-pepperoni"],
  ],
};

interface Props {
  kind: keyof typeof rounds;
  selected: string[];
  options: {id:string; name:string}[];
  reveal: (id:string) => void;
}

export function RecipeGame({kind,selected,options,reveal}:Props) {
  const [round, setRound] = useState(-1);
  const levels = rounds[kind];
  function start(index:number) {
    playFoley("tap");
    setRound(index);
  }
  if (round < 0) return (
    <button className="flex items-center gap-2 rounded-full bg-amber-100 px-4 py-2.5 text-sm font-black text-amber-950 mb-3"
      onClick={()=>start(0)}><Trophy size={17}/>تحدّي أيمن</button>
  );
  const goal = levels[round];
  const done = goal.filter(id=>selected.includes(id)).length;
  return <section className="mb-4 rounded-2xl bg-[#fff4dc] p-3 text-[#391a0e]">
    <div className="flex items-center justify-between gap-2 text-sm font-black">
      <span aria-live="polite">{done===goal.length ? "عاشت إيدك! كملت الوصفة" : "ضيف المكوّنات · "+done+" من "+goal.length}</span>
      <button aria-label="إنهاء التحدّي" onClick={()=>start(-1)}><X size={21}/></button>
    </div>
    <div className="mt-2 flex gap-1">
      {goal.map(id=>{
        const found = selected.includes(id);
        return <button key={id} onClick={()=>reveal(id)} aria-pressed={found}
          className="relative flex-1 rounded-xl border-2 border-transparent bg-white p-1 text-xs font-bold aria-pressed:border-green-600">
          <img className="mx-auto h-11 w-full object-contain" alt="" src={photo(id)}/>
          {options.find(item=>item.id===id)?.name}
          {found && <Check className="absolute top-0 left-0 rounded-full bg-green-700 text-white" size={17}/>}
        </button>;
      })}
    </div>
    {done===goal.length && <button className="mt-2 rounded-full bg-[#332014] px-4 py-2 text-sm font-bold text-white"
      onClick={()=>start(round===levels.length-1 ? -1 : round+1)}>{round===levels.length-1?"كملت التحديات":"التحدّي التالي"}</button>}
  </section>;
}

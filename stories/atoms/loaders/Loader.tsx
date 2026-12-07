import React from "react";
import { default as cn } from "classnames";

export interface ILoaderProps {
	size?: "lg" | "md" | "sm";
	variant?: "primary" | "black" | "white";
	className?: string;
}
const Loader: React.FC<ILoaderProps> = ({ size = "lg", variant = "primary", className }) => {
	return (
		<>
			<i
				className={cn(
					"rounded-full inline-block animate-spinSlower m-auto",
					size === "lg" ? "w-10 h-10 border-2" : size === "md" ? "w-5 h-5 border" : "w-4 h-4 border",
					// the track is black at 20% in light mode and white at 20% in dark mode (--plenum-tint), so it shows on
					// the dark page; a plain dark: class would outrank the arc and the call sites' own colours
					variant === "primary"
						? "border-[rgb(var(--plenum-tint,0_0_0)/0.2)] border-r-primary-600"
						: variant === "black"
						? "border-transparent-black-20 border-r-black"
						: "border-transparent-white-50 border-r-white",
					className
				)}
				role="status"
			/>
		</>
	);
};

export default Loader;

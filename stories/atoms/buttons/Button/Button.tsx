import { default as cn } from "classnames";
import { twMerge } from "tailwind-merge";
import React, { HTMLAttributeAnchorTarget, forwardRef } from "react";
import { DynamicIcon, UnifiedIconName, IDynamicIconProps } from "../../icons";

export type BTNActionType = "primary" | "secondary" | "alternative" | "danger" | "danger-secondary" | "warning";

export interface IButtonProps
	extends Omit<React.DetailedHTMLProps<React.ButtonHTMLAttributes<HTMLButtonElement>, HTMLButtonElement>, "ref"> {
	/** Is the button a Primary CTA, alternative or danger button? */
	actionType?: BTNActionType;
	/** How lg should the button be? - Defaults to 'sm'. Explicitly passing "xs" or "sm" also opts the button out of the default min-w-[150px] floor. */
	size?: "xs" | "sm" | "md" | "lg" | "xl";
	/** The Button's text content. */
	label: string;
	/** The Icon to be displayed inside the button. */
	icon?: IDynamicIconProps | UnifiedIconName;
	/** Does the button width grow to fill it's container? */
	fullWidth?: boolean;
	/** Optionally render as anchor tag */
	asLink?: {
		href: string;
		target: HTMLAttributeAnchorTarget;
		title?: string;
	};
	/** The placement of the icon relative to the text content. */
	iconPosition?: "trailing" | "leading";
	/** Use an custom svg element */
	CustomSVGIcon?: JSX.Element;
	/** Is the associated content loading? */
	isLoading?: boolean;
	className?: string;
	iconObj?: React.ReactNode;
	iconClassName?: string;
}
/**
 * Primary UI component for user interaction
 */
// Keyboard focus is a 1px ring. Outlined buttons sit it directly on the edge; filled buttons add a 1px
// white offset so a ring in the fill's own colour stays visible.
const _Button = (
	{
		actionType = "primary",
		size,
		label,
		icon,
		iconObj,
		CustomSVGIcon,
		fullWidth = false,
		iconPosition = "leading",
		asLink,
		isLoading = false,
		className,
		iconClassName,
		...props
	}: IButtonProps,
	ref: React.LegacyRef<HTMLButtonElement>
) => {
	const resolvedSize = size ?? "sm";
	// The 130px floor only applies to labeled buttons that haven't explicitly opted into a
	// compact size — icon-only buttons and explicit size="xs"/"sm" call sites keep their own width.
	const applyMinWidth = !!label && size !== "xs" && size !== "sm";
	let iconStyles = cn(
		{
			"text-white h-5 w-5 stroke-[1.5]":
				(actionType === "primary" && !props.disabled) || actionType === "danger"
		},
		// a disabled primary's icon matches its label (dimmed in dark mode, white in light)
		{ "text-on-primary-disabled h-5 w-5 stroke-[1.5]": actionType === "primary" && !!props.disabled },
		{ "text-primary-700 h-5 w-5 stroke-[1.5]": actionType === "secondary" },
		{ "text-gray-400 h-5 w-5 stroke-[1.5]": actionType === "alternative" },
		{ "text-transparent-black-40 h-5 w-5 stroke-[1.5]": actionType === "warning" }
	);

	if (iconClassName) {
		iconStyles = cn(iconStyles, iconClassName);
	}

	const loaderColors = cn(
		{ "border-r-white": actionType === "primary" },
		{ "border-primary-200 border-r-primary-700": actionType === "secondary" },
		{ "border-gray-200 border-r-gray-700": actionType === "alternative" },
		{ "border-red-800 border-r-white": actionType === "danger" },
		{ "border-yellow-800 border-r-transparent-black-70": actionType === "warning" }
	);
	const loaderSize = cn(
		{ "h-4 w-4": resolvedSize === "sm" },
		{ "h-5 w-5": resolvedSize === "md" },
		{ "h-6 w-6 ": resolvedSize === "lg" }
	);

	return asLink ? (
		//@ts-ignore
		<a
			{...{
				href: asLink.href,
				target: asLink.target,
				title: asLink.title,
				className: twMerge(
					cn(
						"inline-flex items-center justify-center gap-x-2  font rounded-[3px] outline-none focus-visible:ring-1 focus-visible:ring-primary-600 transition-all",
						{ "min-w-[130px]": applyMinWidth },
						{ "w-full": fullWidth },
						{ "px-[11px] py-[7px] text-xs": resolvedSize === "xs" },
						{ "px-[13px] py-[9px] text-sm": resolvedSize === "sm" },
						{ "px-[17px] py-[9px] text-sm": resolvedSize === "md" },
						{ "px-[17px] py-[9px] text-base": resolvedSize === "lg" },
						{ "px-[25px] py-[13px] text-base": resolvedSize === "xl" },
						{
							"bg-primary-600 text-white focus-visible:ring-offset-1 focus-visible:ring-offset-white hover:border-primary-700 hover:bg-primary-700 disabled:bg-primary-300 disabled:hover:bg-primary-300 disabled:text-on-primary-disabled disabled:focus-visible:ring-0":
								actionType === "primary"
						},
						{
							" bg-primary-50  border-primary-400 border hover:border-primary-500 text-primary-700 hover:bg-primary-100   focus-within:bg-primary-100  focus-visible:bg-primary-100 focus:bg-primary-100 active:bg-primary-100 disabled:bg-primary-50 disabled:hover:bg-primary-50 disabled:text-primary-300 disabled:focus-visible:ring-0":
								actionType === "secondary"
						},
						{
							"border-gray-300 bg-white border  text-gray-700 hover:bg-gray-50 focus-visible:!border-gray-300 focus-within:!border-gray-300 focus:!border-gray-300 active:!border-gray-300 disabled:bg-gray-50 disabled:hover:bg-gray-50 disabled:text-gray-300 disabled:focus-visible:ring-0":
								actionType === "alternative"
						},
						{
							" bg-red-600 text-white hover:bg-red-700 focus-visible:!ring-red-500 focus-visible:ring-offset-1 focus-visible:ring-offset-white disabled:bg-red-400 disabled:hover:bg-red-400 disabled:text-gray-50 disabled:focus-visible:ring-0":
								actionType === "danger"
						},
						{
							" bg-yellow-500 text-transparent-black-70 hover:bg-yellow-700 focus-visible:!ring-yellow-500 focus-visible:ring-offset-1 focus-visible:ring-offset-white disabled:bg-yellow-400 disabled:hover:bg-yellow-400 disabled:text-transparent-black-70 disabled:focus-visible:ring-0":
								actionType === "warning"
						},
						className ? className : ""
					)
				),
				onClick: props.onClick
			}}
		>
			{" "}
			{CustomSVGIcon &&
				(isLoading ? (
					<div className={cn("h-4 rounded-full w-4 border-2 m-0 animate-spin", loaderColors, loaderSize)} />
				) : (
					<i>{CustomSVGIcon}</i>
				))}
			{iconObj &&
				iconPosition === "leading" &&
				(!isLoading ? (
					<>{iconObj}</>
				) : (
					<div className={cn("h-4 rounded-full w-4 border-2 m-0 animate-spin", loaderColors, loaderSize)} />
				))}
			{icon &&
				iconPosition === "leading" &&
				(isLoading ? (
					<div className={cn("h-4 rounded-full w-4 border-2 m-0 animate-spin", loaderColors, loaderSize)} />
				) : typeof icon === "string" ? (
					<DynamicIcon {...{ icon: icon, className: iconStyles }} />
				) : (
					<DynamicIcon {...{ ...icon, className: iconStyles }} />
				))}
			{!icon && !CustomSVGIcon && isLoading && (
				<div className={cn("h-4 rounded-full w-4 border-2 m-0 animate-spin", loaderColors, loaderSize)} />
			)}
			{label}
			{icon &&
				iconPosition === "trailing" &&
				(isLoading ? (
					<div className={cn("h-4 rounded-full w-4 border-2 m-0 animate-spin", loaderColors, loaderSize)} />
				) : typeof icon === "string" ? (
					<DynamicIcon {...{ icon: icon, className: iconStyles }} />
				) : (
					<DynamicIcon {...{ ...icon, className: iconStyles }} />
				))}
			{iconObj &&
				iconPosition === "trailing" &&
				(!isLoading ? (
					<>{iconObj}</>
				) : (
					<div className={cn("h-4 rounded-full w-4 border-2 m-0 animate-spin", loaderColors, loaderSize)} />
				))}
		</a>
	) : (
		<button
			type="button"
			className={twMerge(
				cn(
					" px-4 py-2 inline-flex items-center justify-center gap-x-2 rounded outline-none focus-visible:ring-1 focus-visible:ring-primary-600 transition-all h-9",
					{ "min-w-[130px]": applyMinWidth },
					{ "w-full": fullWidth },
					{ "text-xs": resolvedSize === "xs" },
					{ "text-sm": resolvedSize === "sm" },
					{ "text-sm": resolvedSize === "md" },
					{ "text-base": resolvedSize === "lg" },
					{ "text-base": resolvedSize === "xl" },
					{
						"bg-primary-600 text-white focus-visible:ring-offset-1 focus-visible:ring-offset-white hover:border-primary-700 hover:bg-primary-700 disabled:bg-primary-300 disabled:hover:bg-primary-300 disabled:text-on-primary-disabled disabled:focus-visible:ring-0":
							actionType === "primary"
					},
					{
						" bg-primary-50  border-primary-400 border hover:border-primary-500 text-primary-700 hover:bg-primary-100   focus-within:bg-primary-100  focus-visible:bg-primary-100 focus:bg-primary-100 active:bg-primary-100 disabled:bg-primary-50 disabled:hover:bg-primary-50 disabled:text-primary-300 disabled:focus-visible:ring-0":
							actionType === "secondary"
					},
					{
						"border-gray-300 bg-white border  text-gray-700 hover:bg-gray-50 focus-visible:!border-gray-300 focus-within:!border-gray-300 focus:!border-gray-300 active:!border-gray-300 disabled:bg-gray-50 disabled:hover:bg-gray-50 disabled:text-gray-300 disabled:focus-visible:ring-0":
							actionType === "alternative"
					},
					{
						"bg-red-600 text-white hover:bg-red-700 focus-visible:!ring-red-500 focus-visible:ring-offset-1 focus-visible:ring-offset-white disabled:bg-red-400 disabled:hover:bg-red-400 disabled:text-gray-50 disabled:focus-visible:ring-0":
							actionType === "danger"
					},
					{
						"border-gray-300 border bg-white text-red-600 hover:bg-red-50 focus-visible:!ring-red-500 active:bg-red-100 disabled:bg-white disabled:hover:bg-white disabled:text-red-300 disabled:!ring-0 disabled:focus-visible:ring-0":
							actionType === "danger-secondary"
					},
					{
						"bg-yellow-500 text-transparent-black-70 hover:bg-yellow-700 focus-visible:!ring-yellow-500 focus-visible:ring-offset-1 focus-visible:ring-offset-white disabled:bg-yellow-300 disabled:hover:bg-yellow-300 disabled:text-transparent-black-30 disabled:focus-visible:ring-0":
							actionType === "warning"
					},
					className ? className : ""
				)
			)}
			ref={ref}
			{...props}
		>
			{CustomSVGIcon &&
				(isLoading ? (
					<div className={cn("h-4 rounded-full w-4 border-2 m-0 animate-spin", loaderColors, loaderSize)} />
				) : (
					<i>{CustomSVGIcon}</i>
				))}
			{iconObj &&
				iconPosition === "leading" &&
				(!isLoading ? (
					<>{iconObj}</>
				) : (
					<div className={cn("h-4 rounded-full w-4 border-2 m-0 animate-spin", loaderColors, loaderSize)} />
				))}

			{icon &&
				iconPosition === "leading" &&
				(isLoading ? (
					<div className={cn("h-4 rounded-full w-4 border-2 m-0 animate-spin", loaderColors, loaderSize)} />
				) : typeof icon === "string" ? (
					<DynamicIcon {...{ icon: icon, className: iconStyles }} />
				) : (
					<DynamicIcon {...{ ...icon, className: iconStyles }} />
				))}

			{!icon && !CustomSVGIcon && isLoading && (
				<div className={cn("h-4 rounded-full w-4 border-2 m-0 animate-spin", loaderColors, loaderSize)} />
			)}
			{label}
			{icon &&
				iconPosition === "trailing" &&
				(isLoading ? (
					<div className={cn("h-4 rounded-full w-4 border-2 m-0 animate-spin", loaderColors, loaderSize)} />
				) : typeof icon === "string" ? (
					<DynamicIcon {...{ icon: icon, className: iconStyles }} />
				) : (
					<DynamicIcon {...{ ...icon, className: iconStyles }} />
				))}
			{iconObj &&
				iconPosition === "trailing" &&
				(!isLoading ? (
					<>{iconObj}</>
				) : (
					<div className={cn("h-4 rounded-full w-4 border-2 m-0 animate-spin", loaderColors, loaderSize)} />
				))}
		</button>
	);
};

const Button = forwardRef<HTMLButtonElement, IButtonProps>(_Button);

export default Button;

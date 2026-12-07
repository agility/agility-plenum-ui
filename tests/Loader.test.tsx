import React from "react";
import { render, screen } from "@testing-library/react";
import Loader from "../stories/atoms/loaders/Loader";

describe("Loader", () => {
	it("draws the primary track from --plenum-tint, so it follows the colour mode", () => {
		render(<Loader />);
		const ring = screen.getByRole("status");
		expect(ring).toHaveClass("border-[rgb(var(--plenum-tint,0_0_0)/0.2)]", "border-r-primary-600");
		expect(ring).not.toHaveClass("border-transparent-black-20");
	});

	it("leaves the black and white variants alone", () => {
		const { rerender } = render(<Loader variant="black" />);
		expect(screen.getByRole("status")).toHaveClass("border-transparent-black-20", "border-r-black");
		rerender(<Loader variant="white" />);
		expect(screen.getByRole("status")).toHaveClass("border-transparent-white-50", "border-r-white");
	});
});

import {describe, expect, it} from "vitest";
import React from "react";
import {render, screen, within} from "@testing-library/react";
import Table from "../components/simple-table";

describe("Table", () => {
    it("renders the headers and every cell", () => {
        render(<Table data={{
            id: "test-table",
            headers: ["Name", "Value"],
            rows: [["a", "1"], ["b", "2"]],
            columnClasses: ["main-col", ""]
        }}/>);

        const table = screen.getByRole("table");
        expect(within(table).getAllByRole("columnheader").map(th => th.textContent)).toEqual(["Name", "Value"]);
        expect(within(table).getAllByRole("row")).toHaveLength(3);
        expect(screen.getByText("b")).toHaveClass("main-col");
    });
});

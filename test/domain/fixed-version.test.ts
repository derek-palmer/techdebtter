import { describe, expect, it } from "vitest";
import { selectFixedVersion } from "../../src/domain/fixed-version.js";

describe("selectFixedVersion", () => {
  it.each([
    ["keeps an exact version", "4.17.15", ["4.17.21"], "4.17.21"],
    ["uses a lone inclusive lower bound", "4.17.15", [">=4.17.19"], "4.17.19"],
    ["picks the lowest version above installed", "3.0.5", ["2.2.25, 3.1.23, 3.2.8"], "3.1.23"],
    ["considers separate entries", "1.0.0", ["2.0.0", "1.2.0"], "1.2.0"],
    ["compares segments as numbers", "1.9.0", ["1.10.0, 1.8.0"], "1.10.0"],
    ["accepts one exact version when installed is absent", undefined, ["2.0.0"], "2.0.0"],
  ])("%s", (_name, installed, fixed, expected) => {
    expect(selectFixedVersion(installed, fixed)).toBe(expected);
  });

  it.each([
    ["no fixed versions", "1.0.0", []],
    ["nothing above installed", "4.0.0", ["2.2.25, 3.1.23"]],
    ["a fixed version equal to installed", "2.0", ["2.0.0"]],
    ["pessimistic constraints", "2.0.1", ["~> 2.0.9, >= 2.0.9.2, ~> 2.1.4"]],
    ["an exclusive lower bound", "1.0.0", [">1.2.0"]],
    ["an upper bound", "1.0.0", [">=1.2.0, <2.0.0"]],
    ["an OR range", "1.0.0", [">=1.2.0 || >=2.1.0"]],
    ["a prerelease", "1.0.0", ["2.0.0-rc.1"]],
    ["an unreadable installed version", "unknown", ["2.0.0"]],
    ["several versions when installed is absent", undefined, ["1.2.0, 2.0.0"]],
  ])("refuses %s", (_name, installed, fixed) => {
    expect(selectFixedVersion(installed, fixed)).toBeUndefined();
  });
});

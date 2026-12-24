// @vitest-environment jsdom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../App";
import {
  deletePhoto,
  fetchPhoto,
  listPhotos,
  uploadPhoto,
} from "../api/photos";
import {
  adoptLegacyPhotos,
  createFamily,
  listFamilies,
  replaceFamilyCodes,
} from "../api/families";
import { resizePhoto } from "./resizePhoto";

vi.mock("../api/images", () => ({
  fetchImages: vi.fn(async () => Array.from({ length: 20 }, (_, i) => `e${i}`)),
}));
vi.mock("../api/scores", () => ({
  getTopTenScores: vi.fn(async () => ({ four: [], six: [] })),
  createScore: vi.fn(),
}));
vi.mock("../api/games", () => ({
  startGame: vi.fn(async () => "game-1"),
  finishGame: vi.fn(),
}));
vi.mock("../api/photos", () => ({
  listPhotos: vi.fn(),
  fetchPhoto: vi.fn(async () => new Blob(["jpeg"])),
  uploadPhoto: vi.fn(async () => "new-id"),
  deletePhoto: vi.fn(async () => {}),
}));
vi.mock("../api/families", () => ({
  listFamilies: vi.fn(),
  createFamily: vi.fn(),
  replaceFamilyCodes: vi.fn(),
  adoptLegacyPhotos: vi.fn(async () => 3),
}));
vi.mock("./resizePhoto", () => ({
  resizePhoto: vi.fn(async () => new Blob(["small"])),
}));

const httpError = (status: number) =>
  Object.assign(new Error(`Request failed with status code ${status}`), {
    isAxiosError: true,
    response: { status, data: {} },
  });

const PHOTO_IDS = Array.from({ length: 10 }, (_, i) => `id${i}`);
let nextUrl = 0;

beforeEach(() => {
  localStorage.clear();
  window.location.hash = "";
  vi.mocked(listPhotos).mockResolvedValue({
    familyName: "The Baroks",
    ids: PHOTO_IDS,
  });
  URL.createObjectURL = vi.fn(() => `blob:photo-${nextUrl++}`);
  URL.revokeObjectURL = vi.fn();
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const unlock = async (code: string) => {
  fireEvent.click(await screen.findByRole("button", { name: /Family photos/ }));
  fireEvent.change(screen.getByLabelText(/Family code/), {
    target: { value: code },
  });
  fireEvent.click(screen.getByRole("button", { name: "Unlock" }));
};

describe("family photos", () => {
  it("unlocks with the family code and plays with photo cards", async () => {
    render(<App />);
    await unlock("blue-bunny");
    await screen.findByText(/The Baroks · 10 photos ready/);
    expect(listPhotos).toHaveBeenCalledWith({ familyCode: "blue-bunny" });
    expect(localStorage.getItem("familyCode")).toBe("blue-bunny");

    fireEvent.click(screen.getByRole("button", { name: /Eden's mode/ }));
    fireEvent.click(screen.getByRole("radio", { name: /Family/ }));
    fireEvent.click(screen.getByRole("button", { name: /4x4/ }));

    const board = await screen.findByRole("group", { name: "Game board" });
    const cards = within(board).getAllByRole("button");
    cards.forEach((card) => fireEvent.click(card));
    expect(
      within(board).getAllByRole("button", { name: "Family photo" }),
    ).toHaveLength(16);
    expect(board.querySelectorAll("img")).toHaveLength(16);
  });

  it("keeps emoji cards unless the family set is picked", async () => {
    localStorage.setItem("familyCode", "blue-bunny");
    render(<App />);
    await screen.findByText(/The Baroks · 10 photos ready/);
    fireEvent.click(screen.getByRole("button", { name: /Eden's mode/ }));
    expect(
      screen.getByRole("radio", { name: /Emoji/ }).getAttribute("aria-checked"),
    ).toBe("true");
    fireEvent.click(screen.getByRole("button", { name: /4x4/ }));
    const board = await screen.findByRole("group", { name: "Game board" });
    expect(board.querySelectorAll("img")).toHaveLength(0);
  });

  it("rejects a wrong code and forgets it", async () => {
    vi.mocked(listPhotos).mockRejectedValue(httpError(401));
    render(<App />);
    await unlock("nope");
    expect((await screen.findByRole("alert")).textContent).toBe(
      "That's not the family code",
    );
    expect(localStorage.getItem("familyCode")).toBeNull();
    expect(screen.queryByRole("radio")).toBeNull();
  });

  it("turns photos off again", async () => {
    localStorage.setItem("familyCode", "blue-bunny");
    render(<App />);
    fireEvent.click(await screen.findByRole("button", { name: "Turn off" }));
    expect(localStorage.getItem("familyCode")).toBeNull();
    screen.getByRole("button", { name: /Family photos/ });
  });
});

describe("photo manager", () => {
  it("logs in, uploads resized photos and deletes them", async () => {
    window.location.hash = "#/photos";
    vi.spyOn(window, "confirm").mockReturnValue(true);
    vi.mocked(listPhotos).mockResolvedValue({
      familyName: "The Baroks",
      ids: ["id0", "id1"],
    });
    render(<App />);

    fireEvent.change(await screen.findByLabelText("Photo manager code"), {
      target: { value: "manager-code" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Open" }));
    const grid = await screen.findByRole("list", { name: "Photos" });
    expect(within(grid).getAllByRole("listitem")).toHaveLength(2);
    expect(listPhotos).toHaveBeenCalledWith({ managerCode: "manager-code" });
    screen.getByRole("heading", { name: /The Baroks photos/ });

    const file = new File(["big"], "beach.heic", { type: "image/jpeg" });
    fireEvent.change(screen.getByLabelText(/Add photos/), {
      target: { files: [file] },
    });
    await waitFor(() => expect(uploadPhoto).toHaveBeenCalled());
    expect(resizePhoto).toHaveBeenCalledWith(file);
    expect(vi.mocked(uploadPhoto).mock.calls[0][1]).toBe("manager-code");

    fireEvent.click(
      within(grid).getAllByRole("button", { name: "Remove photo" })[0],
    );
    await waitFor(() =>
      expect(deletePhoto).toHaveBeenCalledWith("id0", "manager-code"),
    );
    expect(fetchPhoto).toHaveBeenCalled();
  });
});

describe("owner page", () => {
  it("creates a family, shows its codes once, and moves the old photos", async () => {
    window.location.hash = "#/families";
    vi.spyOn(window, "confirm").mockReturnValue(true);
    const baroks = {
      id: "f1",
      name: "The Baroks",
      createdAt: "2026-12-24T00:00:00Z",
      photoCount: 0,
    };
    vi.mocked(listFamilies)
      .mockResolvedValueOnce({ families: [], legacyPhotoCount: 3 })
      .mockResolvedValue({ families: [baroks], legacyPhotoCount: 3 });
    vi.mocked(createFamily).mockResolvedValue({
      id: "f1",
      name: "The Baroks",
      viewCode: "honey-otter-rainbow-42",
      adminCode: "abcdefghjkmnpqrstuvw",
    });
    vi.mocked(replaceFamilyCodes).mockResolvedValue({
      viewCode: "new-view-code-11",
      adminCode: "newadmincode",
    });
    render(<App />);

    fireEvent.change(await screen.findByLabelText("Owner code"), {
      target: { value: "owner-secret" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Open" }));
    await screen.findByText("No families yet.");
    expect(listFamilies).toHaveBeenCalledWith("owner-secret");

    fireEvent.change(screen.getByLabelText("Family name"), {
      target: { value: "The Baroks" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Add family" }));
    const codes = await screen.findByRole("status");
    expect(codes.textContent).toContain("honey-otter-rainbow-42");
    expect(codes.textContent).toContain("abcdefghjkmnpqrstuvw");
    expect(createFamily).toHaveBeenCalledWith("The Baroks", "owner-secret");

    const families = await screen.findByRole("list", { name: "Families" });
    fireEvent.click(
      within(families).getByRole("button", { name: /Move the 3 old photos/ }),
    );
    await waitFor(() =>
      expect(adoptLegacyPhotos).toHaveBeenCalledWith("f1", "owner-secret"),
    );

    fireEvent.click(
      within(families).getByRole("button", { name: "New codes" }),
    );
    await waitFor(() =>
      expect(screen.getByRole("status").textContent).toContain(
        "new-view-code-11",
      ),
    );
    fireEvent.click(screen.getByRole("button", { name: "Done" }));
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("forgets a wrong owner code", async () => {
    window.location.hash = "#/families";
    vi.mocked(listFamilies).mockRejectedValue(httpError(401));
    render(<App />);
    fireEvent.change(await screen.findByLabelText("Owner code"), {
      target: { value: "nope" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Open" }));
    await screen.findByRole("alert");
    expect(localStorage.getItem("ownerToken")).toBeNull();
    screen.getByLabelText("Owner code");
  });
});

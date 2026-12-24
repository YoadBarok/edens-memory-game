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
  vi.mocked(listPhotos).mockResolvedValue(PHOTO_IDS);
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
    await screen.findByText(/10 family photos ready/);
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
    await screen.findByText(/10 family photos ready/);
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
    vi.mocked(listPhotos).mockResolvedValue(["id0", "id1"]);
    render(<App />);

    fireEvent.change(await screen.findByLabelText("Admin code"), {
      target: { value: "admin-secret" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Open" }));
    const grid = await screen.findByRole("list", { name: "Photos" });
    expect(within(grid).getAllByRole("listitem")).toHaveLength(2);
    expect(listPhotos).toHaveBeenCalledWith({ adminToken: "admin-secret" });

    const file = new File(["big"], "beach.heic", { type: "image/jpeg" });
    fireEvent.change(screen.getByLabelText(/Add photos/), {
      target: { files: [file] },
    });
    await waitFor(() => expect(uploadPhoto).toHaveBeenCalled());
    expect(resizePhoto).toHaveBeenCalledWith(file);
    expect(vi.mocked(uploadPhoto).mock.calls[0][1]).toBe("admin-secret");

    fireEvent.click(
      within(grid).getAllByRole("button", { name: "Remove photo" })[0],
    );
    await waitFor(() =>
      expect(deletePhoto).toHaveBeenCalledWith("id0", "admin-secret"),
    );
    expect(fetchPhoto).toHaveBeenCalled();
  });
});

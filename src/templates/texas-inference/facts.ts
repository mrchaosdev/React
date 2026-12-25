/** Every figure here comes from https://github.com/mrchaosdev/texas-inference (lib/site.ts, lib/gpus.ts). */

export const GPU_GB = 288;
export const SERVER_GB = GPU_GB * 8;

export type Step = {
  title: string;
  body: string;
  /** Labels pinned to parts of the model while this step is on screen. */
  tags: { node: string; text: string }[];
};

export const STEPS: Step[] = [
  {
    title: "Everything sits in one 8U box",
    body: "Two processors, eight GPUs, fast storage and the parts that join them. The model is an illustration, and the case differs from maker to maker.",
    tags: [{ node: "TopCover", text: "Lid" }, { node: "Fan_Wall", text: "Fans" }, { node: "Front_Grille", text: "Front grille" }],
  },
  {
    title: "Two Xeon processors with 128 cores",
    body: "Intel Xeon 6767P chips share 3,072 GB of system memory. Both support Intel TDX, which encrypts the memory of a running virtual machine.",
    tags: [{ node: "CPU_Heatsink_0", text: "Xeon 6767P" }, { node: "CPU_Heatsink_1", text: "Xeon 6767P" }],
  },
  {
    title: "45.9 TB of storage, kept in Texas",
    body: "Your data and models stay on NVMe drives at the front of the server. A TPM 2.0 chip holds the keys and records how the machine started.",
    tags: [{ node: "Storage_E1S", text: "NVMe drives" }, { node: "TPM_Module", text: "TPM 2.0" }],
  },
  {
    title: "Eight NVIDIA B300 GPUs",
    body: "Each one sits under its own heatsink and has 288 GB of memory. All eight together have 2,304 GB.",
    tags: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({ node: `GPU_Heatsink_${i}`, text: String(i + 1) })),
  },
  {
    title: "A link that joins all eight",
    body: "NVLink lets the GPUs share one large model. NVIDIA lists 1.8 TB a second for each GPU, and the traffic between them can be encrypted.",
    tags: [{ node: "NVSwitch_Heatsinks", text: "NVSwitch" }],
  },
];

export const CHIPS = ["B300", "B200", "H200", "H100"] as const;
export const METRICS = [
  { id: "memory", label: "Memory", unit: "GB", values: [288, 180, 141, 80], note: "Memory on one GPU." },
  { id: "bandwidth", label: "Memory speed", unit: "TB/s", values: [8, 8, 4.8, 3.35], note: "The most data one GPU can read from its own memory in a second." },
  { id: "nvlink", label: "NVLink", unit: "TB/s", values: [1.8, 1.8, 0.9, 0.9], note: "How fast one GPU can talk to the others." },
  { id: "fp8", label: "8-bit speed", unit: "PFLOPS", values: [72, 72, 32, 32], note: "Peak for a server with eight GPUs, using sparsity." },
] as const;

export const GUARDS = [
  { title: "At the door", body: "A Palo Alto Networks PA-440 firewall stands in front of the server. It is a separate device, and its rules are written for each customer.", status: "Set up for each customer" },
  { title: "On the drives", body: "Files, models and checkpoints stay on the server’s own NVMe drives in Texas. Their keys can be locked to the TPM chip.", status: "Set up for each customer" },
  { title: "In system memory", body: "Your work runs in an Intel TDX trust domain. The memory is encrypted, and the host system cannot read it.", status: "Announced" },
  { title: "In GPU memory", body: "The B300 starts in a confidential mode, and the link from the processor to the GPU is encrypted.", status: "Announced" },
  { title: "Between GPUs", body: "When a model runs across several GPUs, the NVLink traffic between them is encrypted.", status: "Announced" },
];

export const FAQ = [
  ["Who is this for?", "Teams that want to run AI on private data. Dedicated inference is planned for teams of 25 to 100 people. GPU rental starts at one GPU."],
  ["What is dedicated inference?", "A lane reserved for your team’s requests, running an open-source model that Texas Inference looks after. You do not manage the server."],
  ["How long can I rent GPUs for?", "By the day, week, month or quarter. Every request depends on what is free and has to be confirmed."],
  ["What does it cost?", "Prices are not public yet. Each quote is worked out from the service, the number of GPUs and the length of the rental."],
  ["Is the encryption checked?", "The parts marked “Announced” come from the company’s own announcement and are waiting for a final check. The chip makers document support for each of them."],
] as const;

export const TERMS = ["Day", "Week", "Month", "Quarter"] as const;

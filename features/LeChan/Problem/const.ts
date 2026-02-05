import { Priority, Problem } from "./type";

export const ProblemList: { label: string; value: Problem }[] = [
  { label: "Tai nạn", value: Problem.Accident },
  { label: "Hỏng hóc", value: Problem.Damaged },
  { label: "Mất hàng", value: Problem.LostItem },
  { label: "Khác", value: Problem.Other },
];

export const PriorityList: {
  label: string;
  value: Priority;
  bgColor: string;
}[] = [
  { label: "Thấp", value: Priority.Low, bgColor: "#008B8F" },
  { label: "Trung bình", value: Priority.Medium, bgColor: "#378F00" },
  { label: "Cao", value: Priority.High, bgColor: "#E49700" },
  { label: "Khẩn cấp", value: Priority.Extreme, bgColor: "#FD0F0F" },
];

import ErrorMessage from "@/constants/ErrorMessage";
import { ProductListType } from "@/interface";

import classnames from "classnames";
import { Platform } from "react-native";

export * from "./api";

export const formatPrice = (price: number) => {
  return price.toLocaleString("vi-VN", {
    style: "currency",
    currency: "VND",
  });
};

export const formatDate = (date: Date) => {
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, "0"); // Months are 0-based, so we add 1
  const day = date.getDate().toString().padStart(2, "0");

  return `${year}-${month}-${day}`;
};

export const formatDateTime = (input: string) => {
  const date: Date = new Date(input);
  const day = date.getDate().toString().padStart(2, "0");
  const month = (date.getMonth() + 1).toString().padStart(2, "0"); // Months are 0-based, so we add 1
  const year = date.getFullYear();
  const hours = date.getHours().toString().padStart(2, "0");
  const minutes = date.getMinutes().toString().padStart(2, "0");

  return `${day}/${month}/${year} ${hours}:${minutes}`;
};

export const debounce = (func: (...args: any[]) => any, timeout = 300) => {
  let timer: any;
  return (...args: any[]) => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      func.apply(this, args);
    }, timeout);
  };
};

export function generateUUID() {
  // Generate a random hexadecimal string
  function generateRandomHex(length: number) {
    let result = "";
    for (let i = 0; i < length; i++) {
      result += Math.floor(Math.random() * 16).toString(16);
    }
    return result;
  }

  return generateRandomHex(8) + "-" + generateRandomHex(4);
}

type ErrorResponseType = {
  result?: {
    status: "ERROR";
    code?: string;
    message?: string;
  };
  error: Object;
};

export function getErrResponseMessage(error: ErrorResponseType) {
  return (
    ErrorMessage[error?.result?.code as string] ||
    error?.result?.message ||
    "Đăng ký không thành công"
  );
}

export function processProductList(productList: ProductListType) {
  const currentTime = new Date().getTime();
  return productList.map((category) => {
    return {
      ...category,
      productList: category.productList.map((product) => {
        return {
          ...product,
          image_256: product.image_256 + `?t=${currentTime}`,
          image_1024: product.image_1024 + `?t=${currentTime}`,
        };
      }),
    };
  });
}

export const createFormData = (photo: any, body: { [key: string]: any }) => {
  const data = new FormData();
  if (photo)
    data.append("image", {
      name: photo.fileName,
      type: photo.type,
      uri:
        Platform.OS === "android"
          ? photo.uri
          : photo.uri.replace("file://", ""),
      data: photo.data,
    } as any);

  Object.keys(body).forEach((key) => {
    data.append(key, body[key]);
  });

  return data;
};

// Function to convert selected day and time to Date object
export function convertToDate(selectedDay: string, selectedTime: string) {
  const now = new Date(); // Get current date
  const timePattern = /(\d{1,2}):(\d{2})/; // Regex to capture hours and minutes
  const timeMatch = selectedTime.match(timePattern);

  if (timeMatch) {
    const hours = parseInt(timeMatch[1], 10);
    const minutes = parseInt(timeMatch[2], 10);

    // Determine which day to use
    if (selectedDay.toLowerCase() === "hôm nay") {
      // Use today's date
      now.setHours(hours);
      now.setMinutes(minutes);
    } else if (selectedDay.toLowerCase() === "ngày mai") {
      // Use tomorrow's date
      now.setDate(now.getDate() + 1);
      now.setHours(hours);
      now.setMinutes(minutes);
    } else {
      console.log("selectedDay", selectedDay);
      console.log("selectedTime", selectedTime);
    }

    now.setSeconds(0); // Set seconds to 0
    now.setMilliseconds(0); // Set milliseconds to 0

    return now; // Return the Date object
  }

  throw new Error("Invalid time format");
}

// Function to convert Date object to selected day and time format
export function convertToSelectedDayTime(dateTime: Date) {
  const now = new Date();
  const hours = dateTime.getHours();
  const minutes = dateTime.getMinutes();
  const timeString = `${hours.toString().padStart(2, "0")}:${minutes
    .toString()
    .padStart(2, "0")}`;

  // Compare dates to determine if it's today or tomorrow
  const isToday = dateTime.toDateString() === now.toDateString();
  const isTomorrow =
    dateTime.toDateString() ===
    new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + 1
    ).toDateString();

  let ret: { date: string; time: string } = { date: "", time: timeString };

  if (isToday) {
    ret.date = "Hôm nay";
  } else if (isTomorrow) {
    ret.date = "Ngày mai";
  }
  return ret;
}
export function getNextTimeSnappedTo30Min() {
  const now = new Date(); // Get current date and time

  // Calculate the next 30-minute interval
  const minutes = now.getMinutes();
  const remainder = minutes % 30;

  // Round up to the next 30-minute mark
  if (remainder !== 0) {
    now.setMinutes(minutes + (30 - remainder) + 30);
  }

  // If setting minutes exceeds 59, increment the hour
  // if (now.getMinutes() === 0) {
  //   now.setHours(now.getHours() + 1);
  // }

  // Ensure the time is within the range 8:30 to 22:30
  const hours = now.getHours();
  if (hours < 8 || (hours === 8 && now.getMinutes() < 30)) {
    now.setHours(8, 30, 0, 0); // Set to 8:30
  } else if (hours > 22 || (hours === 22 && now.getMinutes() > 30)) {
    now.setHours(8, 30, 0, 0); // Set to 8:30 the next day
    now.setDate(now.getDate() + 1);
  } else {
    now.setSeconds(0); // Set seconds to 0
    now.setMilliseconds(0); // Set milliseconds to 0
  }

  return now; // Return the Date object representing the next time
}

export const getDaysUntil = (dateString: string): number => {
  const [day, month, yearAndTime] = dateString.split("/");
  const [year, time] = yearAndTime.split(" ");
  const targetDate = new Date(`${year}-${month}-${day}T${time}:00`);
  const currentDate = new Date();
  const diffTime = targetDate.getTime() - currentDate.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

export const parseExpiredTime = (dateString: string) => {
  const [datePart, timePart] = dateString.split(" ");

  const [day, month, year] = datePart.split("/").map(Number);

  const [hours, minutes] = timePart.split(":").map(Number);
  const dateObject = new Date(year, month - 1, day, hours, minutes);
  return dateObject;
};

export const getRemainingDays = (targetDate: Date) => {
  const today: Date = new Date();
  today.setHours(0, 0, 0, 0);

  const timeDiff: number = targetDate.getTime() - today.getTime();

  const remainingDays: number = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));

  return remainingDays < 0 ? 0 : remainingDays;
};


export const formatNumber = (number: number) => {
  return number.toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).replace(/,/g, ".");
};

type StripOptions = {
  keepLineBreaks?: boolean;     // insert \n for block-level separators
  collapseWhitespace?: boolean; // normalize consecutive spaces/newlines
};

export function stripHtmlRN(html: string, opts: StripOptions = {}): string {
  if (!html) return '';
  const { keepLineBreaks = true, collapseWhitespace = true } = opts;

  let s = String(html);

  // 1) Remove scripts/styles and HTML comments
  s = s
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '');

  // 2) Optional: insert line breaks for block-level boundaries before stripping tags
  if (keepLineBreaks) {
    s = s
      .replace(/<(br|hr)\s*\/?>/gi, '\n')
      .replace(/<\/(p|div|section|article|header|footer|main|aside|nav|h[1-6]|li|tr|table|ul|ol)>/gi, '\n');
  }

  // 3) Strip all remaining tags
  s = s.replace(/<[^>]+>/g, '');

  // 4) Decode HTML entities (common named + numeric)
  s = decodeEntities(s);

  // 5) Whitespace normalization
  if (collapseWhitespace) {
    // normalize spaces/tabs
    s = s.replace(/\r/g, '').replace(/[ \t]+/g, ' ');
    if (keepLineBreaks) {
      // trim spaces before newlines, collapse many blank lines
      s = s.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n');
    } else {
      s = s.replace(/\s+/g, ' ');
    }
  }

  return s.trim();
}

function decodeEntities(input: string): string {
  // Common named entities
  const map: Record<string, string> = {
    '&nbsp;': ' ',
    '&amp;': '&',
    '&lt;': '<',
    '&gt;': '>',
    '&quot;': '"',
    '&#39;': "'",
    '&apos;': "'",
  };
  let out = input.replace(/&(nbsp|amp|lt|gt|quot|#39|apos);/g, m => map[m] ?? m);

  // Numeric entities: &#DDDD; or &#xHHHH;
  out = out.replace(/&#(\d+);/g, (_, d) => {
    const code = Number(d);
    return Number.isFinite(code) ? String.fromCodePoint(code) : _;
  });
  out = out.replace(/&#x([0-9A-Fa-f]+);/g, (_, h) => {
    const code = parseInt(h, 16);
    return Number.isFinite(code) ? String.fromCodePoint(code) : _;
  });

  // Non-breaking spaces → normal spaces
  return out.replace(/\u00A0/g, ' ');
}

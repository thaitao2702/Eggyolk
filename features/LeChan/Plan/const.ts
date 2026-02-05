import { PlanStatusType } from "./type";

export enum PlanType {
  Import = "import",
  Export = "export",
}

export const BASE_URL = "https://trucking.lechan.net/";
//export const BASE_URL = "https://lechan.bnw.ventures/";

export const PlanStatusConfig: Record<PlanStatusType, any> = {
  // received_order: {
  //   import: {
  //     text: "Xe đã nhận lệnh",
  //   },
  //   export: {
  //     text: "Xe đã nhận lệnh",
  //   },
  // },
  picked_up: {
    import: {
      text: "Xe đã lấy hàng",
      shortText: "Đã lấy hàng",
      imagesConfig: [
        { label: "Ảnh sườn cont bên trái", number: 1 },
        { label: "Ảnh sườn cont bên phải", number: 1 },
        { label: "Ảnh cánh cửa cont", number: 1 },
        { label: "Ảnh chỉ hãng tàu", number: 1 },
        { label: "Ảnh phơi lấy hàng", number: 1 },
      ]
    },
    export: {
      text: "Xe đã lấy vỏ",
      shortText: "Đã lấy vỏ",
      imagesConfig: [
        { label: "Ảnh sườn cont bên trái", number: 1 },
        { label: "Ảnh sườn cont bên phải", number: 1 },
        { label: "Ảnh cánh cửa cont", number: 1 },
        { label: "Ảnh chỉ hãng tàu", number: 1 },
        { label: "Ảnh phơi lấy vỏ", number: 1 },
        { label: "Ảnh bên trong container", number: 1 },
      ]
    },
    images_number: 5,
    backgroundColor: "#2D77C2",
  },
  arrived_at_warehouse: {
    import: {
      text: "Xe đã đến kho",
      shortText: "Đã đến kho",
      imagesConfig: [
        { label: "Ảnh công ty chủ hàng", number: 1 }
      ]
    },
    export: {
      text: "Xe đã đến kho",
      shortText: "Đã đến kho",
      imagesConfig: [
        { label: "Ảnh công ty chủ hàng", number: 1 }
      ]
    },
    images_number: 4,
    backgroundColor: "#F0A500",
  },
  delivered: {
    import: {
      text: "Xe đã trả xong hàng",
      shortText: "Đã trả xong hàng",
      imagesConfig: [
        { label: "Ảnh sàn cont", number: 1 },
        { label: "Ảnh biên bản giao hàng", number: 1 }
      ]
    },
    export: {
      text: "Xe đã đóng xong hàng",
      shortText: "Đã đóng hàng",
      imagesConfig: [
        { label: "Ảnh cánh cửa cont kẹp chì", number: 1 }
      ]
    },
    images_number: 1,
    backgroundColor: "#388E3C",
  },
  unloaded: {
    import: {
      text: "Xe đã hạ vỏ",
      shortText: "Đã hạ vỏ",
      imagesConfig: [
        { label: "Ảnh phơi hạ vỏ", number: 1 },
      ]
    },
    export: {
      text: "Xe đã hạ hàng",
      shortText: "Đã hạ hàng",
      imagesConfig: [
        { label: "Ảnh phơi hạ hàng", number: 1 },
      ]
    },
    images_number: 4,
    backgroundColor: "#757575",
  },
};

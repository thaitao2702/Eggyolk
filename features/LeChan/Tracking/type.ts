export type TrackingListApiResponse = {
  import: TrackingItemType[];
  export: TrackingItemType[];
};

export type TrackingType = keyof TrackingListApiResponse;

export type TrackingItemType = {
  id: number;
  name: string;
  shippingLines: string;
  codeContainer: string | null;
  licensePlateNumber: string;
  date: string;
  type: string;
};

export type TrackingDetailType = {
  id: number;
  name: string;
  status: string;
  fleetLocation: {
    latitude: number;
    longitude: number;
    state: number;
    plate_number: string;
  };
  type: string;
  cargoOwner: string | null;
  portLoading: string;
  portDischarge: string;
  licensePlateNumber: string;
  container: string;
  codeContainer: string;
  shippingLines: string;
  payload: any;
  route: string;
  images: {
    [key: string]: {
      label: string;
      images: Array<{
        id: number;
        name: string;
        status: string;
        url: string;
        create_date: string;
      }>;
    };
  };
  documents: Array<{
    file_name: string;
    name: string;
    url: string;
    uploaded_by: string;
    type: string;
  }>;
  chatter: any[];
  mentionUser: Array<{
    id: number;
    name: string;
    position: string;
    phone: string;
    email: string;
    image: string;
    type: string;
  }>;
};

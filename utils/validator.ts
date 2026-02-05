export const isEmailValidate = (email: string) => {
  return /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4}$/.test(email);
};

const regexPhoneNumber = /(\+84[3|5|7|8|9])([0-9]{8})\b/g;

export const isValidPhoneNumber = (phoneNumber: string) =>
  phoneNumber.match(regexPhoneNumber) ? true : false;

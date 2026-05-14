class HttpError extends Error {
  public status: number; // အပြင်မှာ ကြေညာပါ

  constructor(status: number, message: string) {
    super(message);
    this.status = status; // လက်နဲ့ ပြန်ရေးပေးပါ
    this.name = "HttpError";
    Object.setPrototypeOf(this, HttpError.prototype);
  }
}
export default HttpError;

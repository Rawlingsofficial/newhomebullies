export type Sex = "male" | "female";
export type PuppyStatus = "available" | "reserved" | "sold";

export type Puppy = {
  id: string;
  name: string;
  sex: Sex;
  color: string;
  age: string;
  price: string;
  status: PuppyStatus;
  description: string;
  photos: string[];
  sortOrder: number;
};

export type Parent = {
  id: string;
  name: string;
  sex: Sex;
  color: string;
  description: string;
  photo: string;
  sortOrder: number;
};

export type Settings = {
  phone: string;
  location: string;
};

export type SiteData = {
  puppies: Puppy[];
  parents: Parent[];
  settings: Settings;
};

export type Intent = "buy" | "reserve";

export type Message = {
  id: string;
  intent: Intent;
  puppy: string;
  name: string;
  email: string;
  phone: string;
  delivery: string;
  message: string;
  createdAt: string; // ISO date
};

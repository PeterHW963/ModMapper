export type University = {
  id: string;
  name: string;
  country: string;
};

export type DirectoryUniversity = University & { mappingCount: number };

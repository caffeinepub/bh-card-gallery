import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Search } from 'lucide-react';

interface GalleryControlsProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  sortBy: 'dateAcquired' | 'year' | 'profitLoss';
  onSortChange: (sort: 'dateAcquired' | 'year' | 'profitLoss') => void;
  filterCondition: string;
  onFilterChange: (condition: string) => void;
  filterSport: string;
  onSportChange: (sport: string) => void;
  filterTag: string;
  onTagChange: (tag: string) => void;
  conditions: string[];
  sports: string[];
  availableTags: string[];
}

export default function GalleryControls({
  searchQuery,
  onSearchChange,
  sortBy,
  onSortChange,
  filterCondition,
  onFilterChange,
  filterSport,
  onSportChange,
  filterTag,
  onTagChange,
  conditions,
  sports,
  availableTags,
}: GalleryControlsProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by player, team, or set..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-9"
          />
        </div>

        <div className="flex gap-4 flex-wrap">
          {sports.length > 0 && (
            <div className="w-40">
              <Select value={filterSport} onValueChange={onSportChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Sport" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Sports</SelectItem>
                  {sports.map((sport) => (
                    <SelectItem key={sport} value={sport}>
                      {sport}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="w-40">
            <Select value={sortBy} onValueChange={onSortChange}>
              <SelectTrigger>
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="dateAcquired">Date Added</SelectItem>
                <SelectItem value="year">Year</SelectItem>
                <SelectItem value="profitLoss">Profit/Loss</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {conditions.length > 0 && (
            <div className="w-40">
              <Select value={filterCondition} onValueChange={onFilterChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Condition" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Conditions</SelectItem>
                  {conditions.map((condition) => (
                    <SelectItem key={condition} value={condition}>
                      {condition}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {availableTags.length > 0 && (
            <div className="w-40">
              <Select value={filterTag} onValueChange={onTagChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Filter by tag" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Tags</SelectItem>
                  {availableTags.map((tag) => (
                    <SelectItem key={tag} value={tag}>
                      {tag}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

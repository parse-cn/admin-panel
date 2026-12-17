<?php

namespace Parse\AdminPanel\Resources\Details;

use Closure;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use InvalidArgumentException;

final readonly class Detail
{
    /** @param Closure(Request, Model): bool|null $pageWhen */
    private function __construct(
        private DetailPresentation $presentation,
        private ?Closure $pageWhen = null,
        public string $width = 'md',
    ) {}

    public static function make(): self
    {
        return new self(DetailPresentation::Sheet);
    }

    public function asPage(): self
    {
        return new self(DetailPresentation::Page, width: $this->width);
    }

    /** @param Closure(Request, Model): bool $condition */
    public function asPageWhen(Closure $condition): self
    {
        return new self($this->presentation, $condition, $this->width);
    }

    public function width(string $width): self
    {
        if (! in_array($width, ['sm', 'md', 'lg', 'xl', '2xl'], true)) {
            throw new InvalidArgumentException("Unsupported detail width: {$width}");
        }

        return new self($this->presentation, $this->pageWhen, $width);
    }

    public function isPage(Request $request, Model $record): bool
    {
        return $this->pageWhen !== null
            ? (bool) ($this->pageWhen)($request, $record)
            : $this->presentation === DetailPresentation::Page;
    }
}

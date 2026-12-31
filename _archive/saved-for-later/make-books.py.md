# Saved for later: make-books.py

## Cut 2026-12-31: Find it at a library, under each book

```python
    # For anyone who'd rather borrow than buy: WorldCat finds the libraries near them that have it
    find = "https://search.worldcat.org/search?q=" + urllib.parse.quote_plus(f"{title} {author}")
    lines.append(f'    <p class="book-borrow"><a class="quiet-link" href="{e(find)}">Find it at a library →</a></p>')
```

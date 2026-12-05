using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.RazorPages;
using System.Threading.Tasks;
using project.Services;

namespace project.Pages.Dashboard
{
    // The Storage department now lives inside the main dashboard (view "dept-storage"), like every
    // other department. This address is kept so old links and bookmarks still land there.
    [Authorize]
    public class StorageModel : PageModel
    {
        private readonly IDepartmentAccessService _departmentAccessService;

        public StorageModel(IDepartmentAccessService departmentAccessService)
        {
            _departmentAccessService = departmentAccessService;
        }

        public async Task<IActionResult> OnGetAsync()
        {
            if (!await _departmentAccessService.CanAccessDepartmentAsync("storage"))
            {
                return RedirectToPage("/Account/AccessDenied");
            }

            return Redirect("/#dept-storage");
        }
    }
}

#!/usr/bin/env python3
"""
Test Suite Runner for CI/CD Integration
Execute test suites with proper logging and reporting
"""

import subprocess
import sys
import json
import time
from datetime import datetime
from pathlib import Path
from typing import Dict, List, Any

class TestSuiteRunner:
    """Run organized test suites"""
    
    def __init__(self, suite_name: str):
        self.suite_name = suite_name
        self.results = {
            'suite': suite_name,
            'start_time': datetime.now().isoformat(),
            'tests': [],
            'passed': 0,
            'failed': 0,
            'duration': 0
        }
    
    def run_python_test(self, test_file: str) -> Dict[str, Any]:
        """Run single Python test"""
        print(f"\n{'='*60}")
        print(f"Running: {test_file}")
        print(f"{'='*60}")
        
        start = time.time()
        try:
            result = subprocess.run(
                ['python', test_file],
                capture_output=True,
                text=True,
                timeout=300
            )
            
            duration = time.time() - start
            passed = result.returncode == 0
            
            test_result = {
                'name': test_file,
                'passed': passed,
                'duration': duration,
                'stdout': result.stdout[:500],
                'stderr': result.stderr[:500] if result.stderr else ''
            }
            
            if passed:
                print(f"✅ PASSED ({duration:.2f}s)")
                self.results['passed'] += 1
            else:
                print(f"❌ FAILED ({duration:.2f}s)")
                self.results['failed'] += 1
                print(f"Error: {result.stderr[:200]}")
            
            self.results['tests'].append(test_result)
            return test_result
            
        except subprocess.TimeoutExpired:
            print(f"⏱️ TIMEOUT")
            self.results['failed'] += 1
            return {'name': test_file, 'passed': False, 'error': 'Timeout'}
        except Exception as e:
            print(f"❌ ERROR: {str(e)}")
            self.results['failed'] += 1
            return {'name': test_file, 'passed': False, 'error': str(e)}
    
    def run_typescript_suite(self, command: str) -> Dict[str, Any]:
        """Run TypeScript test suite"""
        print(f"\n{'='*60}")
        print(f"Running: {command}")
        print(f"{'='*60}")
        
        start = time.time()
        try:
            result = subprocess.run(
                command,
                shell=True,
                capture_output=True,
                text=True,
                timeout=3600
            )
            
            duration = time.time() - start
            passed = result.returncode == 0
            
            if passed:
                print(f"✅ PASSED ({duration:.2f}s)")
                self.results['passed'] += 1
            else:
                print(f"⚠️ COMPLETED with return code {result.returncode}")
            
            return {
                'name': command,
                'passed': passed,
                'duration': duration
            }
            
        except Exception as e:
            print(f"❌ ERROR: {str(e)}")
            self.results['failed'] += 1
            return {'name': command, 'passed': False}
    
    def print_summary(self):
        """Print test summary"""
        total = self.results['passed'] + self.results['failed']
        pass_rate = (self.results['passed'] / total * 100) if total > 0 else 0
        
        print(f"\n{'='*60}")
        print(f"TEST SUMMARY - {self.suite_name}")
        print(f"{'='*60}")
        print(f"Total: {total} | Passed: {self.results['passed']} | Failed: {self.results['failed']}")
        print(f"Pass Rate: {pass_rate:.1f}%")
        print(f"{'='*60}\n")
    
    def save_report(self, output_file: str = 'test-report.json'):
        """Save test report"""
        self.results['end_time'] = datetime.now().isoformat()
        
        with open(output_file, 'w') as f:
            json.dump(self.results, f, indent=2)
        
        print(f"Report saved to: {output_file}")

# ============================================================================
# PREDEFINED TEST SUITES
# ============================================================================

def run_python_quick_suite():
    """Quick Python smoke tests"""
    runner = TestSuiteRunner("python-quick")
    runner.run_python_test("examples_python/05_logger_helpers_example.py")
    runner.print_summary()
    runner.save_report("test-results/python-quick.json")

def run_python_full_suite():
    """Full Python test suite"""
    runner = TestSuiteRunner("python-full")
    tests = [
        "examples_python/01_login_example.py",
        "examples_python/02_search_example.py",
        "examples_python/03_form_example.py",
        "examples_python/04_data_driven_example.py",
        "examples_python/05_logger_helpers_example.py",
    ]
    for test in tests:
        runner.run_python_test(test)
    runner.print_summary()
    runner.save_report("test-results/python-full.json")

def run_typescript_quick_suite():
    """Quick TypeScript smoke tests"""
    runner = TestSuiteRunner("typescript-quick")
    runner.run_typescript_suite("npm test -- --project=chromium")
    runner.print_summary()
    runner.save_report("test-results/typescript-quick.json")

def run_typescript_full_suite():
    """Full TypeScript test suite"""
    runner = TestSuiteRunner("typescript-full")
    runner.run_typescript_suite("npm test")
    runner.print_summary()
    runner.save_report("test-results/typescript-full.json")

# ============================================================================
# MAIN - Run by suite name
# ============================================================================

if __name__ == '__main__':
    # Create output directory
    Path("test-results").mkdir(exist_ok=True)
    
    suite = sys.argv[1] if len(sys.argv) > 1 else "python-quick"
    
    suites = {
        'python-quick': run_python_quick_suite,
        'python-full': run_python_full_suite,
        'typescript-quick': run_typescript_quick_suite,
        'typescript-full': run_typescript_full_suite,
    }
    
    if suite in suites:
        suites[suite]()
    else:
        print(f"Unknown suite: {suite}")
        print(f"Available: {', '.join(suites.keys())}")
        sys.exit(1)
